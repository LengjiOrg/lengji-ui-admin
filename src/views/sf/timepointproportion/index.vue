<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="时间范围" prop="orderDate">
        <el-date-picker
          v-model="queryParams.times"
          :shortcuts="defaultShortcuts"
          class="!w-240px"
          end-placeholder="结束日期"
          start-placeholder="开始日期"
          type="daterange"
          value-format="YYYY-MM-DD"
          @change="handleQuery"
        />
      </el-form-item>

      <el-form-item label="统计维度" prop="dimension">
        <el-select
          v-model="queryParams.dimension"
          class="!w-240px"
          placeholder="维度类型"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_DIMENSION)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="时点" prop="dimension">
        <el-select
          v-model="queryParams.timepoint"
          class="!w-240px"
          placeholder="维度类型"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_TIME_POINT)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="门店" prop="store">
        <el-select
          v-model="queryParams.store"
          multiple
          clearable
          class="!w-240px"
          placeholder="选择门店"
          @change="handleQuery"
        >
          <el-option
            v-for="item in storeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          查询
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <!-- 列表 -->
  <ContentWrap>
    <el-card shadow="never" class="mt-16px">
      <el-auto-resizer>
        <template #default="{ width }">
          <el-table-v2
            v-loading="loading"
            :columns="columns"
            :data="data"
            :width="width"
            :height="560"
            fixed
          />
        </template>
      </el-auto-resizer>
    </el-card>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { beginOfDay, defaultShortcuts, endOfDay, formatDate } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { queryShop } from '@/api/sf'
import { AnyColumn } from 'element-plus/es/components/table-v2/src/common'
import { queryTimeSales } from '@/api/sf/diffComparsion'
import { h } from 'vue'

defineOptions({ name: 'TimePointProportion' })

const storeOptions = ref<{ value: string; label: string }[]>([])

const columns = ref<AnyColumn[]>([])
const data = ref<object[]>([])

const generateColumns = (dates: string[]) => {
  const baseColumns = [
    { key: 'itemName', title: '品名', dataKey: 'itemName', width: 100, fixed: true as const },
    { key: 'itemPrice', title: '单价', dataKey: 'itemPrice', width: 100, fixed: true as const }
  ]

  if (queryParams.store.length > 0) {
    baseColumns.unshift({
      key: 'shopName',
      title: '门店',
      dataKey: 'shopName',
      fixed: true as const,
      width: 100
    })
  }

  const dateColumns = dates.map((date) => {
    return {
      key: `${date}`,
      title: '',
      headerCellRenderer: () =>
        h('div', {
          innerHTML: date.match(/星期[^-]+/)?.[0] + '<br/>' + date.match(/\d{4}-\d{2}-\d{2}/)?.[0]
        }),
      dataKey: `${date}`,
      width: 100
    }
  })

  return [...baseColumns, ...dateColumns]
}

const fetchAndFill = async () => {
  try {
    loading.value = true

    const timePointData = await queryTimeSales({
      startDate: queryParams.times[0],
      endDate: queryParams.times[1],
      percentType: '列占比',
      ignorePercentFlag: false,
      saleTime: queryParams.timepoint,
      unitType: queryParams.dimension == 1 ? '量' : '金额',
      shopCodeList: queryParams.store
    })

    const uniqueDates = [
      ...new Set(timePointData.map((item) => item.saleWeekDay + '-' + item.saleDate))
    ] as string[]

    const formattedData = timePointData.reduce((acc, item) => {
      let key = item.itemName
      if (queryParams.store.length > 0) {
        key = item.shopName + '-' + item.itemName
      } else {
        key = item.itemName
      }

      if (!acc[key]) {
        acc[key] = {
          itemName: item.itemName,
          itemPrice: item.itemPrice,
          shopName: item.shopName
        }
      }

      acc[key][`${item.saleWeekDay}-${item.saleDate}`] = item.saleQty
      return acc
    }, {})

    columns.value = generateColumns(uniqueDates)
    data.value = [...Object.values<Record<string, any>>(formattedData)]

    // 修复数据赋值：将totalValue作为数组元素推入
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

const getShopList = async () => {
  try {
    loading.value = true
    const res = await queryShop()
    storeOptions.value = res
  } catch (error) {
    console.error('获取门店选项失败:', error)
  } finally {
    loading.value = false
  }
}

const queryFormRef = ref() // 搜索的表单
const queryParams = reactive({
  times: [
    formatDate(beginOfDay(new Date(new Date().getTime() - 3600 * 1000 * 24 * 30)), 'YYYY-MM-DD'),
    formatDate(endOfDay(new Date(new Date().getTime() - 3600 * 1000 * 24)), 'YYYY-MM-DD')
  ],
  store: ['313001'],
  timepoint: 15,
  dimension: 1
})

const loading = ref(false) // 新增: 添加 loading 状态

const handleQuery = () => {
  fetchAndFill()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

onMounted(() => {
  getShopList()
  fetchAndFill()
})
</script>

<style>
.el-el-table-v2__header-row .custom-header-cell {
  border-right: 1px solid var(--el-border-color);
}

.el-el-table-v2__header-row .custom-header-cell:last-child {
  border-right: none;
}

.el-primary-color {
  /* background-color: var(--el-color-primary); */
  color: var(--el-table-header-text-color);
  font-size: 14px;
  font-weight: bold;
}

.el-primary-color .custom-header-cell {
  padding: 0 4px;
}
</style>
