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
            :header-height="[50, 40]"
            :data="data"
            :width="width"
            :height="560"
            :header-class="headerClass"
            fixed
          >
            <template #header="propsCur">
              <customized-header v-bind="propsCur" />
            </template>
          </el-table-v2>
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
import { queryDistributeAndSales, queryTimeSales } from '@/api/sf/diffComparsion'
import { FunctionalComponent, h } from 'vue'
import {
  HeaderClassNameGetter,
  TableV2CustomizedHeaderSlotParam,
  TableV2Placeholder
} from 'element-plus'

defineOptions({ name: 'DiffComparison' })

const storeOptions = ref<{ value: string; label: string }[]>([])

const columns = ref<AnyColumn[]>([])
const data = ref<object[]>([])

const generateColumns = (dates: string[]) => {
  const baseColumns = [
    { key: 'itemName', title: '品名', dataKey: 'itemName', width: 150, fixed: 'left' },
    { key: 'itemGroup', title: '分类', dataKey: 'itemGroup', width: 150, fixed: 'left'  }
  ]

  const dateColumns = dates.map((date) => [
    {
      key: `${date}-inventoryYesterday`,
      title: '昨日库存',
      dataKey: `${date}-inventoryYesterday`,
      width: 100
    },
    {
      key: `${date}-distributeExcludeOrderToday`,
      title: '今日发货（不含订货）',
      dataKey: `${date}-distributeExcludeOrderToday`,
      width: 150
    },
    {
      key: `${date}-inventoryToday`,
      title: '今日库存',
      dataKey: `${date}-inventoryToday`,
      width: 100
    },
    {
      key: `${date}-absSale`,
      title: '应计销售',
      dataKey: `${date}-absSale`,
      width: 100
    },
    {
      key: `${date}-actualSale`,
      title: '小票数据',
      dataKey: `${date}-actualSale`,
      width: 100
    },
    {
      key: `${date}-absActualDiff`,
      title: '小票-应计',
      dataKey: `${date}-absActualDiff`,
      width: 100
    },
    {
      key: `${date}-onlineSale`,
      title: '线上销售',
      dataKey: `${date}-onlineSale`,
      width: 100
    },
    {
      key: `${date}-offlineSale`,
      title: '线下销售',
      dataKey: `${date}-offlineSale`,
      width: 100
    }
  ])

  return [...baseColumns, ...dateColumns.flat()]
}

const fetchAndFill = async () => {
  try {
    loading.value = true

    const comparisonData = await queryDistributeAndSales({
      startDate: queryParams.times[0],
      endDate: queryParams.times[1],
      unitType: queryParams.dimension == 1 ? '量' : '金额',
      shopCodeList: queryParams.store
    })

    const totalValue = {
      itemName: '总计',
      itemGroup: ''
    }

    const uniqueDates = [...new Set(comparisonData.map((item) => item.saleDate))] as string[]

    uniqueDates.forEach((date) => {
      totalValue[`${date}-inventoryYesterday`] = 0
      totalValue[`${date}-distributeExcludeOrderToday`] = 0
      totalValue[`${date}-inventoryToday`] = 0
      totalValue[`${date}-absSale`] = 0
      totalValue[`${date}-actualSale`] = 0
      totalValue[`${date}-absActualDiff`] = 0
      totalValue[`${date}-onlineSale`] = 0
      totalValue[`${date}-offlineSale`] = 0
    })

    // 处理数据结构
    const formattedData = comparisonData.reduce((acc, item) => {
      const key = `${item.itemName}-${item.itemGroup}`
      if (!acc[key]) {
        acc[key] = {
          itemName: item.itemName,
          itemGroup: item.itemGroup
        }
      }
      acc[key][`${item.saleDate}-inventoryYesterday`] = item.inventoryYesterday
      acc[key][`${item.saleDate}-distributeExcludeOrderToday`] = item.distributeExcludeOrderToday
      acc[key][`${item.saleDate}-inventoryToday`] = item.inventoryToday
      acc[key][`${item.saleDate}-absSale`] = item.absSale
      acc[key][`${item.saleDate}-actualSale`] = item.actualSale
      acc[key][`${item.saleDate}-absActualDiff`] = item.absActualDiff
      acc[key][`${item.saleDate}-onlineSale`] = item.onlineSale
      acc[key][`${item.saleDate}-offlineSale`] = item.offlineSale

      // 修改: 对数值进行计算并保留2位小数
      totalValue[`${item.saleDate}-inventoryYesterday`] = Number(
        (totalValue[`${item.saleDate}-inventoryYesterday`] + item.inventoryYesterday).toFixed(2)
      )
      totalValue[`${item.saleDate}-distributeExcludeOrderToday`] = Number(
        (
          totalValue[`${item.saleDate}-distributeExcludeOrderToday`] +
          item.distributeExcludeOrderToday
        ).toFixed(2)
      )
      totalValue[`${item.saleDate}-inventoryToday`] = Number(
        (totalValue[`${item.saleDate}-inventoryToday`] + item.inventoryToday).toFixed(2)
      )
      totalValue[`${item.saleDate}-absSale`] = Number(
        (totalValue[`${item.saleDate}-absSale`] + item.absSale).toFixed(2)
      )
      totalValue[`${item.saleDate}-actualSale`] = Number(
        (totalValue[`${item.saleDate}-actualSale`] + item.actualSale).toFixed(2)
      )
      totalValue[`${item.saleDate}-absActualDiff`] = Number(
        (totalValue[`${item.saleDate}-absActualDiff`] + item.absActualDiff).toFixed(2)
      )
      totalValue[`${item.saleDate}-onlineSale`] = Number(
        (totalValue[`${item.saleDate}-onlineSale`] + item.onlineSale).toFixed(2)
      )
      totalValue[`${item.saleDate}-offlineSale`] += Number(
        (totalValue[`${item.saleDate}-offlineSale`] + item.offlineSale).toFixed(2)
      )

      return acc
    }, {})

    columns.value = generateColumns(uniqueDates)

    // 修复数据赋值：将totalValue作为数组元素推入
    data.value = [...Object.values<Record<string, any>>(formattedData), totalValue]
    console.log(111)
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
  store: [],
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

const CustomizedHeader: FunctionalComponent<TableV2CustomizedHeaderSlotParam> = ({
  cells,
  columns,
  headerIndex
}: {
  cells: any[]
  columns: any[]
  headerIndex: number
}) => {
  if (headerIndex === 1) return cells

  const groupCells = [] as typeof cells
  let width = 0

  columns.forEach((column, columnIndex) => {
    if (columnIndex === 0 || columnIndex === 1) {
      width += cells?.[columnIndex]?.props!.column?.width
      groupCells.push(
        h('div', {
          class: 'flex items-center custom-header-cell',
          attrs: {
            role: 'columnheader'
          },
          style: {
            ...cells[columnIndex]?.props!.style,
            width: `${width}px`
          }
        })
      )
      width = 0
    } else {
      width += cells?.[columnIndex]?.props!.column?.width

      if ((columnIndex - 1) % 8 === 0) {
        groupCells.push(
          h(
            'div',
            {
              class: 'flex items-center custom-header-cell',
              attrs: {
                role: 'columnheader'
              },
              style: {
                ...cells[columnIndex]?.props!.style,
                width: `${width}px`
              }
            },
            column.dataKey.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
          )
        )

        width = 0
      }
    }
  })

  return groupCells
}

const headerClass = ({ headerIndex }: Parameters<HeaderClassNameGetter<any>>[0]) => {
  if (headerIndex === 0) return 'custom-header-cell'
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
