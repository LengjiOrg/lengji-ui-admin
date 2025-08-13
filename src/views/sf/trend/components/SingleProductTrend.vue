<template>
  <!-- <div ref="tableContainer" style="width: 100%"> -->
  <el-card shadow="never" class="mt-16px">
    <el-auto-resizer>
      <template #default="{ width }">
        <el-table-v2
          fixed
          v-loading="loading"
          :columns="newColumns"
          :data="listData"
          :header-height="[50, 40]"
          :width="width"
          :height="560"
          :header-class="headerClass"
        >
          <template #header="propsCur">
            <customized-header v-bind="propsCur" />
          </template>
        </el-table-v2>
      </template>
    </el-auto-resizer>
  </el-card>
  <!-- <HVritualTable /> -->
  <!-- </div> -->
</template>
<script lang="ts" setup>
import type { FunctionalComponent } from 'vue'
import type { HeaderClassNameGetter, TableV2CustomizedHeaderSlotParam } from 'element-plus'
import { queryTrend, TrendVO } from '@/api/sf/trend'

const loading = ref(false)
const tableContainer = ref(null)
const containerWidth = ref(0)
const cellWidth = ref(200)

const props = defineProps<{ queryParams: any }>() // 搜索参数

const data = ref([])
const getData = (salesData) => {
  // 重组数据
  const result = salesData.reduce((acc, item) => {
    // 查找是否已存在该商品
    let product = acc.find((p) => p.itemName === item.itemName)

    // 如果不存在则创建新商品对象
    if (!product) {
      product = { itemName: item.itemName }
      acc.push(product)
    }

    // 添加日期和销售数量
    product[item.saleDate] = item.saleQty // props.queryParams?.dimension === 1 ? item.saleQty : item.saleAmount;

    return acc
  }, [])

  return result
}
const getColumns = (data: any[]) => {
  // 提取不重复日期并排序
  // const uniqueDates = [...new Set(data.map(item => item.saleDate))].sort();

  const uniqueData = data.reduce(
    (acc, current) => {
      const isExist = acc.some((item) =>
        props.queryParams.interval === 2
          ? item.intervalTitle === current.intervalTitle
          : item.saleDate === current.saleDate
      )
      if (!isExist) {
        acc.push(current)
      }
      return acc
    },
    [] as typeof data
  )

  const dateObjects = uniqueData.map((item) => {
    const date = item.saleDate
    const dateSales = data.filter((item) => item.saleDate === date)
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
        : `${week}`
    return {
      key: `${date}`,
      title: `${key}`,
      dateSales,
      dataKey: date,
      week: dateRange
    }
  })
  const newColumns = [
    {
      type: 'index',
      width: 150,
      key: 'itemName',
      dataKey: 'itemName',
      fixed: true
    }
  ].concat([...dateObjects])

  return newColumns
}
const listData = ref(getData(data.value))
const columns = ref(getColumns(data.value))
const fixedColumns = columns.value.map((column, columnIndex) => {
  return { ...column, width: column.width || cellWidth }
})
const newColumns = ref(fixedColumns)
const CustomizedHeader: FunctionalComponent<TableV2CustomizedHeaderSlotParam> = ({
  cells,
  columns,
  headerIndex
}) => {
  if (headerIndex === 0) return cells

  const groupCells = [] as typeof cells
  let width = 0
  columns[0] = {
    key: 'itemName',
    dataKey: 'itemName',
    week: '商品',
    width: 150
  }
  columns.forEach((column, columnIndex) => {
    width = cells?.[columnIndex]?.props!.column?.width || cellWidth
    groupCells.push(
      h(
        'div',
        {
          class: 'flex items-center custom-header-cell',
          attrs: { role: 'columnheader' },
          style: {
            ...cells[columnIndex]?.props!.style,
            width: `${width}px`
          }
        },
        column.week
      )
    )
  })
  return groupCells
}

const headerClass = ({ headerIndex }: Parameters<HeaderClassNameGetter<any>>[0]) => {
  if (headerIndex === 1) return 'el-primary-color'
  return ''
}

const viewportWidth = ref(550)
const scrollLeft = ref(0)
const scrollTop = ref(0)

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
    // ignorePercentFlag: false,
    sauceFlag: !!props.queryParams.sauceFlag,
    distributeFlag: true,
    // actualSaleFlag: false,
    queryByShopFlag: false,
    queryByItemFlag: true,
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
    cellWidth.value = 200
  } else {
    cellWidth.value = 150
  }

  try {
    const result = await queryTrend(trendObj)
    data.value = result.list
    columns.value = getColumns(result.list)
    newColumns.value = columns.value.map((column, columnIndex) => {
      return { ...column, width: column.width || cellWidth }
    })
    listData.value = getData(result.list)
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
// const handleScroll = ({ scrollLeft: left, scrollTop: top }) => {
//   scrollLeft.value = left;
//   scrollTop.value = top;
// };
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
