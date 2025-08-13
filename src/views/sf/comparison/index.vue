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
      <el-form-item label="星期" prop="weekday">
        <el-select
          v-model="queryParams.weekday"
          class="!w-240px"
          placeholder="星期几"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.WEEKDAY)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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

      <el-form-item label="类别" prop="samePeriodType">
        <el-select
          v-model="queryParams.samePeriodType"
          multiple
          clearable
          class="!w-240px"
          placeholder="请选择统计类别"
          @change="handleQuery"
        >
          <el-option
            v-for="item in samePeriodTypeOPtions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="模型预测" prop="modelPrediction">
        <el-select
          v-model="queryParams.modelPrediction"
          clearable
          filterable
          class="!w-240px"
          placeholder="选择是否参与模型预测"
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_MODEL_PREDICTION)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="筛选辅料" prop="sauceFlag">
        <el-select v-model="queryParams.sauceFlag" class="!w-240px" @change="handleQuery">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_AUXILIARY_MATERIALS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="占比" prop="staticsProportion">
        <el-select
          v-model="queryParams.staticsProportion"
          class="!w-240px"
          clearable
          @change="handleQuery"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.STATICS_FORECAST_PROPORTION)"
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

      <el-form-item label="单品" prop="itemCodeList">
        <el-select
          v-model="queryParams.itemCodeList"
          class="!w-240px"
          placeholder="单品"
          @change="handleQuery"
          multiple
          clearable
        >
          <el-option
            v-for="dict in productList"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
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
          <el-table-v2 :columns="columns" :data="data" :width="width" :height="560">
            <!-- <template #row="props">
              <Row v-bind="props" />
            </template> -->
          </el-table-v2>
        </template>
      </el-auto-resizer>
    </el-card>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { beginOfDay, defaultShortcuts, endOfDay, formatDate } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { queryShop, queryItem } from '@/api/sf'
import { PeriodComparisonVO, queryPeriodComparison } from '@/api/sf/comparison'
import { cloneVNode } from 'vue'
import { AnyColumn } from 'element-plus/es/components/table-v2/src/common'

defineOptions({ name: 'SamePeriodComparison' })

// 定义数据接口
type StoreDataItem = {
  shopName: string
  samePeriodType: string
  [key: string]: any
}

const columns = ref<AnyColumn[]>([])
const data = ref<StoreDataItem[]>([])
interface ProductItem {
  value: string
  label: string
}

const productList = ref<ProductItem[]>([])

const queryFormRef = ref() // 搜索的表单
const queryParams = reactive({
  weekday: 1, // WEEK, 周
  times: [
    formatDate(beginOfDay(new Date(new Date().getTime() - 3600 * 1000 * 24 * 30)), 'YYYY-MM-DD'),
    formatDate(endOfDay(new Date(new Date().getTime() - 3600 * 1000 * 24)), 'YYYY-MM-DD')
  ],
  store: [],
  itemCodeList: [],
  samePeriodType: [],
  dimension: 1,
  modelPrediction: '',
  staticsProportion: undefined,
  sauceFlag: 0
})

const loading = ref(false) // 新增: 添加 loading 状态

const generateColumns = (dates: string[]) => {
  // 新增: 提取列生成逻辑
  return [
    {
      key: 'itemName',
      title: '品名',
      dataKey: 'itemName',
      width: 150,
      rowSpan: ({ rowIndex }) => {
        const spanLength = queryParams.samePeriodType.length || 6
        return rowIndex % spanLength === 0 ? spanLength : data.value.length % spanLength
      }
    },
    { key: 'samePeriodType', title: '类别', dataKey: 'samePeriodType', width: 150 },
    ...dates.map((date) => ({
      key: date,
      title: date,
      dataKey: date,
      width: 100
    }))
  ]
}

const Row = ({ rowData, rowIndex, cells, columns, rowSpanIndex = 0 }) => {
  // 修改: 将 rowSpanIndex 作为参数
  const rowSpan = columns[rowSpanIndex].rowSpan({ rowData, rowIndex })
  if (rowSpan > 1) {
    const cell = cells[rowSpanIndex]
    const style = {
      ...cell.props.style,
      backgroundColor: 'var(--el-color-primary-light-3)',
      height: `${rowSpan * 50 - 1}px`,
      alignSelf: 'flex-start',
      zIndex: 1
    }
    cells[rowSpanIndex] = cloneVNode(cell, { style })
  }
  return cells
}

const getShopList = async () => {
  try {
    loading.value = true // 新增: 添加 loading 状态
    const res = await queryShop()
    storeOptions.value = res
  } catch (error) {
    console.error('获取门店选项失败:', error)
  } finally {
    loading.value = false // 新增: 添加 loading 状态
  }
}

// 获取单品列表
const getItemList = async () => {
  try {
    const res = await queryItem()
    productList.value = res
  } catch (error) {
    console.error('获取单品列表失败:', error)
  }
}

const judge = (param) => (param === 1 ? true : param === 2 ? false : undefined)
const fetchAndFill = async () => {
  try {
    loading.value = true // 新增: 添加 loading 状态
    const PeriodComparison: PeriodComparisonVO = {
      pageNo: 1,
      pageSize: 10,
      startDate: queryParams.times[0],
      endDate: queryParams.times[1],
      unitType: queryParams.dimension == 1 ? '量' : '金额',
      weekday: queryParams.weekday,
      itemCodeList: queryParams.itemCodeList,
      samePeriodTypeList: queryParams.samePeriodType,
      shopCodeList: queryParams.store,
      ignorePercentFlag: judge(queryParams.modelPrediction),
      showPercentFlag: !!queryParams.staticsProportion,
      sauceFlag: !!queryParams.sauceFlag
    }

    if (queryParams.staticsProportion == 1) {
      PeriodComparison.percentType = '行占比'
    }

    if (queryParams.staticsProportion == 2) {
      PeriodComparison.percentType = '列占比'
    }

    const comparisonData = await queryPeriodComparison(PeriodComparison)

    const dates = [...new Set(comparisonData.map((item) => item.saleDate))]
    columns.value = generateColumns(dates) // 修改: 使用提取的函数生成列

    const groupedData = comparisonData.reduce((acc, item) => {
      const key = `${item.itemName}-${item.samePeriodType}`
      if (!acc[key]) {
        acc[key] = {
          itemName: item.itemName,
          samePeriodType: item.samePeriodType,
          ...dates.reduce((obj, date) => ({ ...obj, [date]: 0 }), {})
        }
      }
      acc[key][item.saleDate] = item.saleQty
      return acc
    }, {})

    data.value = Object.values(groupedData)
  } catch (error) {
    console.error('获取对比数据失败:', error)
  } finally {
    loading.value = false // 新增: 添加 loading 状态
  }
}

const handleQuery = () => {
  fetchAndFill()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

// 初始化 storeOptions 为空数组
const storeOptions = ref<{ value: string; label: string }[]>([])
const samePeriodTypeOPtions = ref<{ value: string; label: string }[]>([
  { value: '昨日库存和早配', label: '昨日库存和早配' },
  { value: '早配', label: '早配' },
  { value: '午配', label: '午配' },
  { value: '晚上库存', label: '晚上库存' },
  { value: '应计销售', label: '应计销售' },
  { value: '小票销售', label: '小票销售' }
])

// 修改: 在组件挂载时调用 QueryShop 方法
onMounted(() => {
  getShopList()
  getItemList()
  fetchAndFill()
})
</script>
