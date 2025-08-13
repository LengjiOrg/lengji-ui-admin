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
          v-hasPermi="['delivery:deliveryPlanMorningResultDetail:save']"
          >保存</el-button
        >
        <el-button
          v-if="!isDetail"
          type="default"
          @click="handleCancel"
          v-hasPermi="['delivery:deliveryPlanMorningResultDetail:cancel']"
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
                :loading="loading"
                type="success"
                plain
                v-hasPermi="['delivery:deliveryPlanMorningResultDetail:export']"
                @click="handleExport"
              >
                <Icon icon="ep:download" class="mr-5px" /> 导出Excel
              </el-button>
            </div>
          </template>
        </FilterForm>
      </ContentWrap>
      <ContentWrap class="table-config-content">
        <el-row :gutter="10">
          <el-col :span="18">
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
                    v-loading="loading"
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
          </el-col>
          <el-col :span="6">
            <div class="h-600px">
              <el-table
                :key="planTableKey"
                :data="planTableData"
                border
                class="draggable-table"
                style="width: 100%; height: 600px"
                v-loading="planLoading"
              >
                <el-table-column label="包装计划表">
                  <el-table-column prop="productName" label="商品名" />
                  <el-table-column prop="spec" label="包装规格" width="90" />
                  <el-table-column prop="weight" label="重量(kg)" width="80" />
                  <el-table-column prop="piecesQty" label="包装个数" width="60" />
                </el-table-column>
              </el-table>
            </div>
          </el-col>
        </el-row>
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
  getMorningResult,
  updateMorningResult,
  exportMorningResultDetail
} from '@/api/delivery/deliveryPlan/morningResult'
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
  price: string
  allDayPlan: string
  morningPlan: string
  storeStock: string
  afternoonStock: string
  morningPlanExcludeStock: string
  planModify: string
  nextDayOrder: string
  morningPlanIncludeOrder: string
  isModify?: boolean
  [key: string]: any
}

interface PlanRowData {
  id?: string
  resultNo: string
  resultDate: string
  productCode: string
  productName: string
  spec: string
  weight: string
  piecesQty: string
}

interface DetailForm {
  resultDate: string
  allDayPlanTotalAmount: string
  morningPlanTotalAmount: string
  storeStockTotalAmount: string
  morningPlanExcludeStockTotalAmount: string
  planModifyTotalAmount: string
  nextDayOrderTotalAmount: string
  morningPlanIncludeOrderTotalAmount: string
  resultNo: string
}

const route = useRoute()
const tableData = ref<TableRowData[]>([])
const originalTableDataRef = ref<TableRowData[]>([]) // 存储原始数据
const planTableData = ref<PlanRowData[]>([])
const planLoading = ref(false)
const exportLoading = ref(false)
const loading = ref(false)
const isEditingMode = ref(false)
const message = useMessage()
const tableKey = computed(() => `table-${isEditingMode.value ? 'edit' : 'view'}-${Date.now()}`)
const planTableKey = computed(
  () => `planTable-${isEditingMode.value ? 'edit' : 'view'}-${Date.now()}`
)
const queryParams = ref({})
const detailForm = reactive<DetailForm>({
  resultDate: '',
  allDayPlanTotalAmount: '',
  morningPlanTotalAmount: '',
  storeStockTotalAmount: '',
  morningPlanExcludeStockTotalAmount: '',
  planModifyTotalAmount: '',
  nextDayOrderTotalAmount: '',
  morningPlanIncludeOrderTotalAmount: '',
  resultNo: ''
})
// 使用新的编辑状态管理，移除旧的编辑变量

// 编辑状态管理
const editingCells = ref(new Set())
const EditingCell = ({
  rowData,
  column,
  onUpdateValue,
  onBlur
}: {
  rowData: TableRowData
  column: any
  onUpdateValue: (value: number) => void
  onBlur?: () => void
}) => {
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
          // 先执行自定义的 onBlur 回调（计算关联数值）
          if (onBlur) {
            onBlur()
          }

          // 然后停止编辑状态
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
        '早配结果'
      )
    )
    return groupCells
  }
  // 第一层表头分组定义
  const headerGroups = [
    { label: '日期', span: 1 },
    { label: detailForm.resultDate, span: 2, backgroundColor: '#fff' },
    { label: '金额合计：', span: 3 },
    { label: detailForm.allDayPlanTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.morningPlanTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.storeStockTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: '', span: 1, backgroundColor: '#fff' },
    { label: detailForm.morningPlanExcludeStockTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.planModifyTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.nextDayOrderTotalAmount, span: 1, backgroundColor: '#fff' },
    { label: detailForm.morningPlanIncludeOrderTotalAmount, span: 1, backgroundColor: '#fff' }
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
    width: 80,
    cellRenderer: ({ rowData }) => rowData.storeCode
  },
  {
    key: 'storeName',
    dataKey: 'storeName',
    title: '店名',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.storeName
  },
  {
    key: 'productCode',
    dataKey: 'productCode',
    title: '商品编码',
    width: 90,
    cellRenderer: ({ rowData }) => rowData.productCode
  },
  {
    key: 'productName',
    dataKey: 'productName',
    title: '商品名',
    width: 100,
    cellRenderer: ({ rowData }) => rowData.productName
  },
  {
    key: 'price',
    dataKey: 'price',
    title: '单价',
    width: 60,
    cellRenderer: ({ rowData }) => rowData.price
  },
  {
    key: 'allDayPlan',
    dataKey: 'allDayPlan',
    title: '全天计划',
    width: 90,
    cellRenderer: ({ rowData }) => rowData.allDayPlan
  },
  {
    key: 'morningPlan',
    dataKey: 'morningPlan',
    title: '早配计划',
    width: 80,
    cellRenderer: ({ rowData }) => rowData.morningPlan
  },
  {
    key: 'storeStock',
    dataKey: 'storeStock',
    title: '门店库存',
    width: 80,
    cellRenderer: ({ rowData }) => rowData.storeStock
  },
  {
    key: 'afternoonStock',
    dataKey: 'afternoonStock',
    title: '下午库存',
    width: 80,
    cellRenderer: ({ rowData }) => rowData.afternoonStock
  },
  {
    key: 'morningPlanExcludeStock',
    dataKey: 'morningPlanExcludeStock',
    title: '减库存早配',
    width: 100,
    cellRenderer: ({ rowData }) => rowData.morningPlanExcludeStock
  },
  {
    key: 'planModify',
    dataKey: 'planModify',
    title: '计划调整',
    width: 90,
    cellRenderer: ({ rowData, rowIndex, column }) => {
      const editing = isEditing(rowIndex, 'planModify')

      const onUpdateValue = (value: number) => {
        // 确保值是数字，只更新显示值，不触发计算
        const numValue = Number(value) || 0
        rowData.planModify = numValue.toString()
      }

      // 失去焦点时触发计算
      const handleBlur = () => {
        const numValue = Number(rowData.planModify) || 0

        // 计算相关金额
        rowData.morningPlanIncludeOrder = (
          Number(rowData.morningPlanExcludeStock) +
          Number(rowData.planModify) +
          Number(rowData.nextDayOrder)
        ).toString()

        // 同步更新原始数据
        const originalRowIndex = originalTableDataRef.value.findIndex(
          (row) => row.id === rowData.id
        )
        if (originalRowIndex !== -1) {
          originalTableDataRef.value[originalRowIndex].planModify = numValue.toString()
          originalTableDataRef.value[originalRowIndex].isModify = true
          originalTableDataRef.value[originalRowIndex].morningPlanIncludeOrder = (
            Number(originalTableDataRef.value[originalRowIndex].morningPlanExcludeStock) +
            Number(originalTableDataRef.value[originalRowIndex].planModify) +
            Number(originalTableDataRef.value[originalRowIndex].nextDayOrder)
          ).toString()
        }
        const targetProduct = originalTableDataRef.value[originalRowIndex].productCode
        const allTargetProducts = originalTableDataRef.value.filter(
          (item) => item.productCode === targetProduct
        )
        const productPlanIncludeOrderSpecs = planTableData.value.filter(
          (item) => item.productCode === targetProduct
        )
        // 更新早配计划重量
        updatePlanModifyWeight(targetProduct, allTargetProducts, productPlanIncludeOrderSpecs)

        // 更新总计金额（基于当前显示的数据）
        updateTotalAmounts()
      }

      if (editing) {
        return h(EditingCell, {
          rowData,
          column,
          onUpdateValue,
          onBlur: handleBlur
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
    key: 'nextDayOrder',
    dataKey: 'nextDayOrder',
    title: '次日订货',
    width: 80,
    cellRenderer: ({ rowData }) => rowData.nextDayOrder
  },
  {
    key: 'morningPlanIncludeOrder',
    dataKey: 'morningPlanIncludeOrder',
    title: '含订货早配',
    width: 100,
    cellRenderer: ({ rowData }) => rowData.morningPlanIncludeOrder
  }
])

const handleCellClick = (row: TableRowData, column: any) => {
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

const getList = async () => {
  loading.value = true
  planLoading.value = true
  try {
    const id = route.query.id as string
    const res = await getMorningResult({ id })
    detailForm.resultDate = res.resultDate
    detailForm.allDayPlanTotalAmount = res.allDayPlanTotalAmount
    detailForm.morningPlanTotalAmount = res.morningPlanTotalAmount
    detailForm.storeStockTotalAmount = res.storeStockTotalAmount
    detailForm.morningPlanExcludeStockTotalAmount = res.morningPlanExcludeStockTotalAmount
    detailForm.planModifyTotalAmount = res.planModifyTotalAmount
    detailForm.nextDayOrderTotalAmount = res.nextDayOrderTotalAmount
    detailForm.morningPlanIncludeOrderTotalAmount = res.morningPlanIncludeOrderTotalAmount
    detailForm.resultNo = res.resultNo

    planTableData.value = res.planRespVOList
    // 保存原始数据
    originalTableDataRef.value = res.detailsRespVOList
    tableData.value = [...res.detailsRespVOList]
    loading.value = false
    planLoading.value = false
  } catch (error: any) {
    message.error(error.message)
    loading.value = false
    planLoading.value = false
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

  // // 重新计算总计金额（基于过滤后的数据）
  // updateTotalAmounts()
}

// 更新总计金额
const updateTotalAmounts = () => {
  detailForm.planModifyTotalAmount = originalTableDataRef.value
    .reduce((acc, curr) => acc + Number(curr.planModify) * Number(curr.price), 0)
    .toFixed(2)
  detailForm.morningPlanIncludeOrderTotalAmount = (
    Number(detailForm.planModifyTotalAmount) +
    Number(detailForm.morningPlanExcludeStockTotalAmount) +
    Number(detailForm.nextDayOrderTotalAmount)
  ).toFixed(2)
}

const updatePlanModifyWeight = (
  targetProduct: string,
  allTargetProducts: any[],
  productPlanIncludeOrderSpecs: any[]
) => {
  planLoading.value = true
  try {
    productPlanIncludeOrderSpecs.sort((a, b) => Number(b.weight) - Number(a.weight))

    const weightMap = new Map()
    productPlanIncludeOrderSpecs.forEach((item) => {
      weightMap.set(Number(item.weight), 0)
    })
    const recurseComputeWeight = (specs: any[], weight: number, map: Map<number, number>) => {
      // 如果没有规格了，直接返回
      if (specs.length === 0) return

      const spec = specs[0]
      const specWeight = Number(spec.weight)

      // 如果是最后一个规格，需要向上取整
      if (specs.length === 1) {
        if (weight > 0) {
          map.set(specWeight, Math.ceil(weight / specWeight) + (map.get(specWeight) || 0) || 0)
        }
        return
      }

      if (weight >= specWeight) {
        // 当前重量足够使用当前规格
        const num = Math.floor(weight / specWeight)
        const rest = weight % specWeight
        map.set(specWeight, num + (map.get(specWeight) || 0))

        // 如果还有剩余重量，继续递归处理
        if (rest > 0) {
          recurseComputeWeight(specs.slice(1), rest, map)
        }
      } else {
        // 当前重量不足以使用当前规格，尝试下一个规格
        recurseComputeWeight(specs.slice(1), weight, map)
      }
    }
    allTargetProducts.forEach((product) => {
      recurseComputeWeight(
        productPlanIncludeOrderSpecs,
        Number(product.morningPlanIncludeOrder),
        weightMap
      )
    })
    planTableData.value.forEach((item) => {
      if (item.productCode === targetProduct) {
        const piecesQty = weightMap.get(Number(item.weight)) || 0
        item.piecesQty = piecesQty.toString()
      }
    })
    planLoading.value = false
  } catch (error: any) {
    message.error(error.message)
    planLoading.value = false
  }
}

// 筛选提交
const handleFilterSubmit = (formData: any) => {
  queryParams.value = formData
  filterTableData(formData)
}

// 筛选重置
const handleFilterReset = (formData: any) => {
  queryParams.value = formData
  // 重置时显示所有数据
  tableData.value = [...originalTableDataRef.value]
  // updateTotalAmounts()
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await exportMorningResultDetail({
      resultNo: detailForm.resultNo,
      ...queryParams.value
    })
    download.excel(data, '早配结果明细列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const originalTableData = ref<TableRowData[]>([])

const handleSave = async () => {
  await message.exportConfirm('确定保存当前修改？')
  // 保存时使用原始数据（包含所有修改）
  let tempTableData = JSON.parse(JSON.stringify(originalTableDataRef.value)) as TableRowData[]
  tempTableData = tempTableData.filter((item) => item.isModify)
  const tempPackagePlanList = JSON.parse(JSON.stringify(planTableData.value))
  try {
    const params = {
      id: route.query.id as string,
      resultNo: detailForm.resultNo,
      resultDate: detailForm.resultDate,
      allDayPlanTotalAmount: detailForm.allDayPlanTotalAmount,
      morningPlanTotalAmount: detailForm.morningPlanTotalAmount,
      storeStockTotalAmount: detailForm.storeStockTotalAmount,
      morningPlanExcludeStockTotalAmount: detailForm.morningPlanExcludeStockTotalAmount,
      planModifyTotalAmount: detailForm.planModifyTotalAmount,
      nextDayOrderTotalAmount: detailForm.nextDayOrderTotalAmount,
      morningPlanIncludeOrderTotalAmount: detailForm.morningPlanIncludeOrderTotalAmount,
      detailsList: tempTableData.map((item) => ({
        id: item.id,
        resultNo: item.resultNo,
        area: item.area,
        storeCode: item.storeCode,
        productCode: item.productCode,
        price: item.price,
        allDayPlan: item.allDayPlan,
        morningPlan: item.morningPlan,
        storeStock: item.storeStock,
        afternoonStock: item.afternoonStock,
        morningPlanExcludeStock: item.morningPlanExcludeStock,
        planModify: item.planModify,
        nextDayOrder: item.nextDayOrder,
        morningPlanIncludeOrder: item.morningPlanIncludeOrder
      })),
      packagePlanList: tempPackagePlanList.map((item) => ({
        id: item.id,
        resultNo: item.resultNo,
        resultDate: item.resultDate,
        productCode: item.productCode,
        spec: item.spec,
        weight: item.weight,
        piecesQty: item.piecesQty
      }))
    }
    await updateMorningResult(params)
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
