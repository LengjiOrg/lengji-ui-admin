<template>
  <!-- 统计列表 -->
  <el-card shadow="never" class="mt-16px">
    <el-auto-resizer>
      <template #default="{ width }">
        <el-table-v2
          v-loading="loading"
          :columns="columns"
          :data="data"
          :header-height="[50, 40]"
          :header-class="headerClass"
          :width="width"
          :height="560"
          fixed
        >
          <template #header="propsCur">
            <customized-header v-bind="propsCur" />
          </template>
        </el-table-v2>
      </template>
    </el-auto-resizer>
  </el-card>
</template>

<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import type { HeaderClassNameGetter, TableV2CustomizedHeaderSlotParam } from 'element-plus'
import { ref, onMounted, defineExpose, defineOptions } from 'vue'
import { queryTrend, TrendVO } from '@/api/sf/trend'
import { AnyColumn } from 'element-plus/es/components/table-v2/src/common'
import { log } from 'console'

defineOptions({ name: 'StoreTrend' })

// 定义数据接口
type StoreDataItem = {
  shopName: string
  [key: string]: any
}
const cellWidth = ref(200)
const headerClass = ({ headerIndex }: Parameters<HeaderClassNameGetter<any>>[0]) => {
  if (headerIndex === 1) return 'el-primary-color'
  return ''
}
const CustomizedHeader: FunctionalComponent<TableV2CustomizedHeaderSlotParam> = ({
  cells,
  columns,
  headerIndex
}) => {
  if (headerIndex === 0) return cells

  const groupCells = [] as typeof cells
  let width = 0
  columns[0] = {
    key: 'shopName',
    dataKey: 'shopName',
    week: '店名',
    width: 150
  }
  columns.forEach((column, columnIndex) => {
    width = cells?.[columnIndex]?.props!.column?.width || cellWidth
    groupCells.push(
      <div
        class="flex items-center custom-header-cell"
        role="columnheader"
        style={{
          ...cells[columnIndex]?.props!.style,
          width: `${width}px`
        }}
      >
        {column.week}
      </div>
    )
  })
  return groupCells
}

const props = defineProps<{ queryParams: any }>() // 搜索参数

const loading = ref(false)
const data = ref<StoreDataItem[]>([])

// 修改transformData函数参数类型为any
const transformData = (list: any[]) => {
  const transformed: any = {}
  list.forEach((item) => {
    if (!transformed[item.shopName]) {
      transformed[item.shopName] = { shopName: item.shopName }
    }
    // 修改: 使用正则表达式提取括号内的内容，不包含括号
    const key =
      props.queryParams.interval === 2
        ? `value_${item.intervalTitle.match(/\((.*)\)/)?.[1] || item.intervalTitle}`
        : `value_${item.saleDate}`
    transformed[item.shopName][key] = item.saleQty
  })
  return Object.values(transformed)
}

const columns = ref<AnyColumn[]>([
  // { key: 'shopName', dataKey: 'shopName', title: '店名', width: 150, fixed: true }
  { type: 'index', width: 50, key: 'shopName', datakey: 'shopName', fixed: true }
])
const getFormattedData = (dataCur) =>
  props.queryParams.interval === 2
    ? dataCur.intervalTitle.match(/(\d{4}-\d{2}-\d{2}\s*-\s*\d{4}-\d{2}-\d{2})/)?.[1]
    : dataCur.saleDate

const handleColumn = (dataCur) => {
  const uniqueData = dataCur?.reduce(
    (acc, current) => {
      const dateRangeCur = getFormattedData(current)
      const isExist = acc.some((item) => {
        const dateRange = getFormattedData(item)
        return dateRange === dateRangeCur
        // return item.saleDate === current.saleDate
      })
      if (!isExist) {
        acc.push(current)
      }
      return acc
    },
    [] as typeof dataCur
  )
  const dateObjects = uniqueData.map((item) => {
    const date = item.saleDate
    const dayOfWeek = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekIndex = new Date(date).getDay()
    const week = dayOfWeek[weekIndex]
    const dateRange =
      props.queryParams.interval === 2
        ? item.intervalTitle.match(/(\d{4}-\d{2}-\d{2}\s*-\s*\d{4}-\d{2}-\d{2})/)?.[1]
        : date

    const key =
      props.queryParams.interval === 2
        ? `${item.intervalTitle.match(/\((.*)\)/)?.[1] || item.intervalTitle}`
        : `${item.saleDate}`
    const titleCur = `value_${key}`
    return {
      key: props.queryParams.interval === 2 ? `${key}` : `${week}`,
      title: `${titleCur}`,
      dataKey: key,
      week: dateRange,
      weekText: week
    }
  })
  return dateObjects
}
const judge = (param) => (param === 1 ? true : param === 2 ? false : undefined)
const genSamePeriodType = (param) => {
  if (param === 1) {
    return '昨日库存和早配'
  } else if (param === 2) {
    return '早配'
  } else if (param === 3) {
    return '午配'
  } else if (param === 4) {
    return '晚上库存'
  } else if (param === 5) {
    return '应计销售'
  } else {
    return '小票销售'
  }
}
const fetchAndFill = async () => {
  loading.value = true

  const trendObj: TrendVO = {
    pageNo: 1,
    pageSize: 100,
    paginationDisabledFlag: true,
    startDate: props.queryParams.times[0],
    endDate: props.queryParams.times[1],
    sauceFlag: !!props.queryParams.sauceFlag,
    distributeFlag: true,
    queryByShopFlag: true,
    queryByItemFlag: false,
    unitType: props.queryParams.dimension == 1 ? '量' : '金额',
    shopCodeList: props.queryParams.shopCodeList,
    itemCodeList: props.queryParams.itemCodeList,
    samePeriodType: genSamePeriodType(props.queryParams.samePeriodType),
    ignorePercentFlag: judge(props.queryParams.modelprediction)
  }

  if (props.queryParams.staticsProportion == 1) {
    trendObj.percentType = '行占比'
  }

  if (props.queryParams.staticsProportion == 2) {
    trendObj.percentType = '列占比'
  }

  if (props.queryParams.interval == 2) {
    trendObj.intervalType = '周'
  }

  try {
    const result = await queryTrend(trendObj)

    let newData: any[] = []
    newData = transformData(result.list)

    // 动态生成 columns
    // const uniqueDates = [
    //   ...new Set(
    //     newData.flatMap((item) => Object.keys(item).filter((key) => key.startsWith('value_')))
    //   )
    // ]

    const newColumns = handleColumn(result.list)

    columns.value = [
      // { key: 'shopName', dataKey: 'shopName', title: '店名', width: 150, fixed: true },
      { type: 'index', width: 150, key: 'shopName', dataKey: 'shopName', fixed: true },
      ...newColumns.map((item) => ({
        key: item.title,
        dataKey: item.title,
        title: item.key,
        width: cellWidth,
        week: item.week,
        fixed: undefined // 或其他合法值
      }))
      // ...uniqueDates.map((date) => ({
      //   key: date,
      //   dataKey: date,
      //   title: date.replace('value_', ''),
      //   width: 150,
      //   fixed: undefined // 或其他合法值
      // }))
    ]

    data.value = newData
    if (props.queryParams.interval == 2) {
      cellWidth.value = 200
    } else {
      cellWidth.value = 150
    }
  } finally {
    loading.value = false
  }
}

/** 获取统计数据 */
const loadData = async () => {
  loading.value = true
  try {
    await fetchAndFill()
  } finally {
    loading.value = false
  }
}

defineExpose({ loadData })

/** 初始化 */
onMounted(() => {
  loadData()
})
</script>
