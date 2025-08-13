<template>
  <div>
    <!-- 操作按钮区 -->
    <div
      class="flex justify-end position-sticky top-0 bg-white z-10 p-10px border-1px border-solid border-[#ebeef5] rounded-[4px] rounded-bl-none rounded-br-none"
    >
      <div>
        <el-button
          v-if="!isDetail"
          type="primary"
          @click="handleSave"
          v-hasPermi="['delivery:deliveryPlanAfternoonResultDetail:save']"
          >保存</el-button
        >
        <el-button
          v-if="!isDetail"
          type="default"
          @click="handleCancel"
          v-hasPermi="['delivery:deliveryPlanAfternoonResultDetail:cancel']"
          >取消</el-button
        >
      </div>
    </div>
    <div class="table-config-container">
      <ContentWrap class="rounded-tl-none! rounded-tr-none! border-t-none!">
        <FilterForm
          v-model="columns"
          :items="columns"
          labelWidth="130"
          @submit="handleFilterSubmit"
          @reset="handleFilterReset"
        >
          <template #extraActions>
            <div>
              <el-button
                :loading="exportLoading"
                type="success"
                plain
                v-hasPermi="['delivery:deliveryPlanAfternoonResultDetail:export']"
                @click="handleExport"
              >
                <Icon icon="ep:download" class="mr-5px" /> 导出Excel
              </el-button>
            </div>
          </template>
        </FilterForm>
      </ContentWrap>
      <ContentWrap class="table-config-content">
        <div style="width: 100%; height: 600px">
          <el-auto-resizer>
            <template #default="{ height, width }">
              <el-table-v2
                :key="tableKey"
                :columns="virtualColumns"
                :data="tableData"
                :width="width"
                :height="height"
                :header-height="[50, 50, 40]"
                v-loading="tableLoading || loading"
                @cell-click="handleCellClick"
                fixed
              >
                <!-- 表头 -->
                <!-- eslint-disable-next-line vue/no-template-shadow -->
                <template #header="props">
                  <CustomizedHeader v-bind="props" />
                </template>
              </el-table-v2>
            </template>
          </el-auto-resizer>
        </div>
      </ContentWrap>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted, computed, nextTick, h } from 'vue'
import { ElMessage, ElInputNumber } from 'element-plus'
import { Column } from 'element-plus'
import type { FunctionalComponent } from 'vue'
import type { TableV2CustomizedHeaderSlotParam } from 'element-plus'
import {
  getAfternoonResult,
  updateAfternoonResult,
  exportAfternoonResultDetail
} from '@/api/delivery/deliveryPlan/afternoonResult'
import { useMessage } from '@/hooks/web/useMessage'
import download from '@/utils/download'
import { useRoute } from 'vue-router'
import router from '@/router'
import { useTagsViewStore } from '@/store/modules/tagsView'

const props = defineProps<{ type?: string }>()
const isDetail = computed(() => props.type === 'detail')

interface TableRowData {
  id?: string
  resultNo: string
  area: string
  storeCode: string
  storeName: string
  productCode: string
  productName: string
  price: number
  allDayPlan: number
  morningResultAddStock: number
  elevenSales: number
  afternoonPlan: number
  planModify: number
  afternoonOrder: number
  afternoonPlanIncludeOrder: number
  [key: string]: any
}

interface PlanRowData {
  id?: string
  morningResultNo: string
  resultDate: string
  productCode: string
  productName: string
  spec: string
  weight: number
  piecesQty: number
}

interface DetailForm {
  resultDate: string
  afternoonPlanTotalAmount: string
  planModifyTotalAmount: string
  afternoonOrderTotalAmount: string
  afternoonPlanIncludeOrderTotalAmount: string
  resultNo: string
}

const route = useRoute()
const tableData = ref<TableRowData[]>([])
const originalTableDataRef = ref<TableRowData[]>([]) // 存储原始数据
const planTableData = ref<PlanRowData[]>([])
const exportLoading = ref(false)
const tableLoading = ref(false)
const loading = ref(false)
const isEditingMode = ref(false)
const message = useMessage()
const tableKey = computed(() => `table-${isEditingMode.value ? 'edit' : 'view'}-${Date.now()}`)
const queryParams = ref({})
const detailForm = reactive<DetailForm>({
  resultDate: '',
  afternoonPlanTotalAmount: '0',
  planModifyTotalAmount: '0',
  afternoonOrderTotalAmount: '0',
  afternoonPlanIncludeOrderTotalAmount: '0',
  resultNo: ''
})

// 使用新的编辑状态管理，移除旧的编辑变量

// 编辑状态管理
const editingCells = ref(new Set())
const EditingCell = ({ rowData, column, onUpdateValue }) => {
  return h(
    'div',
    {
      class: isDetail.value ? '' : 'editing-cell yellowBg',
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }
    },
    [
      h(ElInputNumber, {
        modelValue: rowData[column.dataKey!],
        'onUpdate:modelValue': onUpdateValue,
        controls: false,
        ref: (el) => {
          if (el) {
            // 组件创建后自动聚焦
            nextTick(() => {
              const component = el as any
              const input = component.$el?.querySelector('.el-input__inner') as HTMLInputElement
              if (input) {
                input.focus()
              }
            })
          }
        },
        style: {
          width: '80px',
          height: '28px'
        },
        onBlur: () => {
          nextTick(() => {
            const rowIndex = tableData.value.findIndex((row) => row === rowData)
            stopEditing(rowIndex, column.dataKey!)
          })
        }
      })
    ]
  )
}

const getCellKey = (rowIndex: number, columnKey: string) => `${rowIndex}-${columnKey}`

const isEditing = (rowIndex: number, columnKey: string) => {
  return editingCells.value.has(getCellKey(rowIndex, columnKey))
}

const startEditing = (rowIndex: number, columnKey: string) => {
  if (isDetail.value) return
  // 清除所有其他编辑状态，确保同时只能编辑一个单元格
  editingCells.value.clear()
  editingCells.value.add(getCellKey(rowIndex, columnKey))
}

const stopEditing = (rowIndex: number, columnKey: string) => {
  editingCells.value.delete(getCellKey(rowIndex, columnKey))
}

// 停止所有编辑
const stopAllEditing = () => {
  editingCells.value.clear()
}

// 自定义表头组件
const CustomizedHeader: FunctionalComponent<TableV2CustomizedHeaderSlotParam> = ({
  cells,
  columns,
  headerIndex
}) => {
  if (headerIndex === 2) return cells
  if (headerIndex === 0) {
    const groupCells: any[] = []
    groupCells.push(
      h(
        'div',
        {
          class: 'flex items-center justify-center custom-header-cell',
          role: 'columnheader',
          style: {
            width: '100%',
            height: '50px',
            borderRight: '1px solid #ebeef5',
            borderBottom: '1px solid #ebeef5',
            backgroundColor: '#f5f7fa',
            color: '#909399',
            fontSize: '14px',
            fontWeight: '600'
          }
        },
        '午配结果'
      )
    )
    return groupCells
  }
  // 第一层表头分组定义
  const headerGroups = [
    { label: '日期', span: 1 },
    { label: detailForm.resultDate, span: 2, backgroundColor: '#fff' },
    { label: '金额合计：', span: 6 },
    { label: detailForm.afternoonPlanTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.planModifyTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.afternoonOrderTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.afternoonPlanIncludeOrderTotalAmount, span: 1, backgroundColor: '#fff' }
  ]

  const groupCells: any[] = []
  let columnIndex = 0

  headerGroups.forEach((group) => {
    let width = 0
    for (let i = 0; i < group.span; i++) {
      if (columns[columnIndex + i]) {
        width += columns[columnIndex + i].width || 100
      }
    }

    groupCells.push(
      h(
        'div',
        {
          class: 'flex items-center justify-center custom-header-cell',
          role: 'columnheader',
          style: {
            width: `${width}px`,
            height: '50px',
            borderRight: '1px solid #ebeef5',
            borderBottom: '1px solid #ebeef5',
            backgroundColor: group?.backgroundColor ?? '#f5f7fa',
            color: group?.backgroundColor ? 'var(--el-text-color-primary)' : '#909399',
            fontSize: '14px',
            fontWeight: group?.backgroundColor ? '500' : '600'
          }
        },
        group.label
      )
    )
    columnIndex += group.span
  })

  return groupCells
}

// 虚拟列表列定义
const virtualColumns = computed<Column[]>(() => [
  {
    key: 'area',
    dataKey: 'area',
    title: '分区',
    width: 60,
    cellRenderer: ({ rowData }) => rowData.area
  },
  {
    key: 'storeCode',
    dataKey: 'storeCode',
    title: '门店编码',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.storeCode
  },
  {
    key: 'storeName',
    dataKey: 'storeName',
    title: '店名',
    width: 180,
    cellRenderer: ({ rowData }) => rowData.storeName
  },
  {
    key: 'productCode',
    dataKey: 'productCode',
    title: '商品编码',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.productCode
  },
  {
    key: 'productName',
    dataKey: 'productName',
    title: '商品名',
    width: 180,
    cellRenderer: ({ rowData }) => rowData.productName
  },
  {
    key: 'price',
    dataKey: 'price',
    title: '单价',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.price
  },
  {
    key: 'allDayPlan',
    dataKey: 'allDayPlan',
    title: '全天计划',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.allDayPlan
  },
  {
    key: 'morningResultAddStock',
    dataKey: 'morningResultAddStock',
    title: '早配加库存',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.morningResultAddStock
  },
  {
    key: 'elevenSales',
    dataKey: 'elevenSales',
    title: '11点销售',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.elevenSales
  },
  {
    key: 'afternoonPlan',
    dataKey: 'afternoonPlan',
    title: '午配计划',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.afternoonPlan
  },
  {
    key: 'planModify',
    dataKey: 'planModify',
    title: '计划调整',
    width: 120,
    cellRenderer: ({ rowData, rowIndex, column }) => {
      const editing = isEditing(rowIndex, 'planModify')

      const onUpdateValue = (value: number) => {
        // 确保值是数字
        const numValue = Number(value) || 0
        rowData.planModify = numValue

        // 计算相关金额
        rowData.afternoonPlanIncludeOrder =
          Number(rowData.afternoonPlan) +
          Number(rowData.planModify) +
          Number(rowData.afternoonOrder)

        // 同步更新原始数据
        const originalRowIndex = originalTableDataRef.value.findIndex(
          (row) => row.id === rowData.id
        )
        if (originalRowIndex !== -1) {
          originalTableDataRef.value[originalRowIndex].planModify = numValue
          originalTableDataRef.value[originalRowIndex].afternoonPlanIncludeOrder =
            Number(originalTableDataRef.value[originalRowIndex].afternoonPlan) +
            Number(originalTableDataRef.value[originalRowIndex].planModify) +
            Number(originalTableDataRef.value[originalRowIndex].afternoonOrder)
        }

        // 更新总计金额（基于当前显示的数据）
        updateTotalAmounts()
      }

      if (editing) {
        return h(EditingCell, {
          rowData,
          column,
          onUpdateValue
        })
      }

      return h(
        'div',
        {
          class: isDetail.value ? '' : 'editable-cell cursor-pointer yellowBg',
          onClick: () => startEditing(rowIndex, 'planModify')
        },
        rowData.planModify
      )
    }
  },
  {
    key: 'afternoonOrder',
    dataKey: 'afternoonOrder',
    title: '下午订货',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.afternoonOrder
  },
  {
    key: 'afternoonPlanIncludeOrder',
    dataKey: 'afternoonPlanIncludeOrder',
    title: '含订货午配',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.afternoonPlanIncludeOrder
  }
])

const handleCellClick = (row, column) => {
  const columnKey = column.key
  const rowIndex = tableData.value.findIndex((r) => r === row)
  if (['planModify'].includes(columnKey)) {
    if (isEditing(rowIndex, columnKey)) {
      stopEditing(rowIndex, columnKey)
    } else {
      startEditing(rowIndex, columnKey)
    }
  } else {
    // 点击其他列时停止所有编辑
    stopAllEditing()
  }
}

// 前端模糊搜索函数
const filterTableData = (searchParams: any) => {
  if (!originalTableDataRef.value.length) return

  let filteredData = originalTableDataRef.value

  // 遍历搜索参数，进行模糊匹配
  Object.keys(searchParams).forEach((key) => {
    const searchValue = searchParams[key]
    if (searchValue && searchValue.trim()) {
      filteredData = filteredData.filter((row) => {
        const cellValue = row[key]
        if (cellValue === null || cellValue === undefined) return false
        return String(cellValue).toLowerCase().includes(String(searchValue).toLowerCase())
      })
    }
  })

  tableData.value = filteredData

  // 重新计算总计金额（基于过滤后的数据）
  updateTotalAmounts()
}

// 更新总计金额
const updateTotalAmounts = () => {
  detailForm.planModifyTotalAmount = tableData.value
    .reduce((acc, curr) => acc + Number(curr.planModify * curr.price), 0)
    .toFixed(2)
  detailForm.afternoonPlanIncludeOrderTotalAmount = (
    Number(detailForm.planModifyTotalAmount) +
    Number(detailForm.afternoonPlanTotalAmount) +
    Number(detailForm.afternoonOrderTotalAmount)
  ).toFixed(2)
}

const getList = async () => {
  tableLoading.value = true
  try {
    const id = route.query.id as string
    const res = await getAfternoonResult(id)
    detailForm.resultDate = res.resultDate
    detailForm.afternoonPlanTotalAmount = res.afternoonPlanTotalAmount
    detailForm.planModifyTotalAmount = res.planModifyTotalAmount
    detailForm.afternoonOrderTotalAmount = res.afternoonOrderTotalAmount
    detailForm.afternoonPlanIncludeOrderTotalAmount = res.afternoonPlanIncludeOrderTotalAmount
    detailForm.resultNo = res.resultNo

    planTableData.value = res.planRespVOList
    // 保存原始数据
    originalTableDataRef.value = res.detailsRespVOList
    tableData.value = [...res.detailsRespVOList]
    tableLoading.value = false
  } catch (error: any) {
    message.error(error.message)
    tableLoading.value = false
  }
}

// 筛选提交
const handleFilterSubmit = (formData) => {
  queryParams.value = formData
  filterTableData(formData)
}

// 筛选重置
const handleFilterReset = (formData) => {
  queryParams.value = formData
  // 重置时显示所有数据
  tableData.value = [...originalTableDataRef.value]
  updateTotalAmounts()
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await exportAfternoonResultDetail({
      resultNo: detailForm.resultNo,
      ...queryParams.value
    })
    download.excel(data, '午配结果明细列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const originalTableData = ref<TableRowData[]>([])

const handleSave = async () => {
  await message.exportConfirm('确定保存当前修改？')
  // 保存时使用原始数据（包含所有修改）
  const tempTableData = JSON.parse(JSON.stringify(originalTableDataRef.value)) as TableRowData[]
  try {
    const params = {
      id: route.query.id as string,
      detailsList: tempTableData.map((item) => ({
        id: item.id,
        resultNo: item.resultNo,
        area: item.area,
        storeCode: item.storeCode,
        productCode: item.productCode,
        price: item.price.toString(),
        allDayPlan: item.allDayPlan.toString(),
        morningResultAddStock: item.morningResultAddStock.toString(),
        elevenSales: item.elevenSales.toString(),
        afternoonPlan: item.afternoonPlan.toString(),
        planModify: item.planModify.toString(),
        afternoonOrder: item.afternoonOrder.toString(),
        afternoonPlanIncludeOrder: item.afternoonPlanIncludeOrder.toString()
      }))
    }
    await updateAfternoonResult(params)
    ElMessage.success('保存成功')
    originalTableData.value = tempTableData
    const curRoute = router.currentRoute.value
    const tagsViewStore = useTagsViewStore()
    tagsViewStore.delView(curRoute)
    router.back()
  } catch (error: any) {
    ElMessage.error(error.message)
  }
}

const handleCancel = () => {
  const curRoute = router.currentRoute.value
  const tagsViewStore = useTagsViewStore()
  tagsViewStore.delView(curRoute)
  router.back()
}

const columns = ref([
  {
    key: 'area',
    label: '分区',
    showSearch: true,
    searchType: 'input',
    searchValue: 'area',
    width: 160
  },
  {
    key: 'storeCode',
    label: '门店编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeCode',
    width: 160
  },
  {
    key: 'storeName',
    label: '店名',
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeName',
    width: 160
  },
  {
    key: 'productCode',
    label: '商品编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'productCode',
    width: 160
  },
  {
    key: 'productName',
    label: '商品名',
    showSearch: true,
    searchType: 'input',
    searchValue: 'productName',
    width: 160
  }
])

onMounted(async () => {
  getList()
})
</script>

<style scoped>
/* 虚拟表格整体边框 */
:deep(.el-table-v2) {
  overflow: hidden;
  border: 1px solid #dcdfe6 !important;
  border-radius: 4px;
}

/* 表头样式 */
:deep(.el-table-v2__header) {
  background-color: #f5f7fa !important;
  border-bottom: 1px solid #dcdfe6;
}

:deep(.el-table-v2__header-row) {
  background-color: #f5f7fa !important;
}

/* 表头单元格边框 */
:deep(.el-table-v2__header-cell) {
  font-weight: 600;
  text-align: center !important;
  background-color: #f5f7fa !important;
  border-right: 1px solid #dcdfe6 !important;
  border-bottom: 1px solid #dcdfe6 !important;
}

/* 表头最后一列不显示右边框 */
:deep(.el-table-v2__header-cell:last-child) {
  border-right: none !important;
}

/* 数据单元格边框 */
:deep(.el-table-v2__cell) {
  display: flex;
  min-height: 32px;
  color: #606266;
  text-align: center;
  background-color: #fff;
  border-right: 1px solid #ebeef5 !important;
  border-bottom: 1px solid #ebeef5 !important;
  justify-content: center;
  align-items: center;
}

/* 数据行最后一列不显示右边框 */
:deep(.el-table-v2__cell:last-child) {
  border-right: none !important;
}

/* 数据行悬停效果 */
:deep(.el-table-v2__row:hover .el-table-v2__cell) {
  background-color: #f5f7fa !important;
}

/* 表格主体区域 */
:deep(.el-table-v2__body) {
  background-color: #fff;
}

.draggable-table {
  margin-bottom: 20px;
}

:deep(.editable-cell) {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  cursor: pointer;
  align-items: center;
  justify-content: center;
}

:deep(.editable-cell:hover) {
  background-color: #f5f7fa !important;
}

:deep(.editing-cell) {
  background-color: #e6f7ff !important;
}

:deep(.editing-input) {
  width: 100%;
  text-align: center;
  background: transparent;
  border: none;
  outline: none;
}

:deep(.yellowBg) {
  background: #fdf6ec !important;
}
</style>
