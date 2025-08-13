<template>
  <!-- 统计列表 -->
  <el-card shadow="never" class="mt-16px">
    <el-table-v2 :columns="columns" :data="data" :width="700" :height="400" fixed />
  </el-card>
</template>
<script setup lang="ts">
defineOptions({ name: 'DeliveryTrend' })

const loading = ref(false)

const generateColumns = (length = 10, prefix = 'column1-', props?: any) =>
  Array.from({ length }).map((_, columnIndex) => ({
    ...props,
    key: `${prefix}${columnIndex}`,
    dataKey: `${prefix}${columnIndex}`,
    title: `Column1 ${columnIndex}`,
    width: 150
  }))

const generateData = (columns: ReturnType<typeof generateColumns>, length = 200, prefix = 'row-') =>
  Array.from({ length }).map((_, rowIndex) => {
    return columns.reduce(
      (rowData, column, columnIndex) => {
        rowData[column.dataKey] = `Row ${rowIndex} - Col ${columnIndex}`
        return rowData
      },
      {
        id: `${prefix}${rowIndex}`,
        parentId: null
      }
    )
  })

const columns = generateColumns(10)
const data = generateData(columns, 1000)
const fetchAndFill = async () => {
  // 1. 加载统计数据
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
