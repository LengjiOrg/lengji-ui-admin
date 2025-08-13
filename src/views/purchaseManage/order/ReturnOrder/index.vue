<template>
  <Dialog title="创建采购退货单" v-model="dialogTableVisible" width="96%">
    <div class="text-center">
      <!-- 提示信息 -->
      <!-- <div class="tip"
        ><el-icon><Warning /></el-icon>只需填写需要退货的批次数据</div
      > -->
      <el-steps
        class="text-center mb-20px"
        :active="step"
        finish-status="success"
        simple
        v-if="tableData.length !== 1"
      >
        <el-step title="1 选择退货批次" />
        <el-step title="2 填写退货数据" />
      </el-steps>
      <!-- 表格 -->
      <div v-if="step === 1 && tableData.length > 1">
        <el-table
          :data="tableData"
          border
          style="width: 100%"
          @select="handleSelect"
          @selection-change="handleSelectionChange"
          ref="tableRef"
        >
          <el-table-column type="selection" width="55" fixed="left" />
          <!-- 表格列配置 -->
          <el-table-column
            v-for="column in columns"
            :key="column.prop"
            :prop="column.prop"
            :label="column.label"
            :width="column.width"
            :align="column.align"
            :class-name="column.className"
          >
            <template #header>
              {{ column.label }}
            </template>
            <template #default="scope">
              <el-input
                v-if="column.prop === 'quantity' || column.prop === 'piecesQty'"
                v-model="scope.row[column.prop]"
                :disabled="!scope.row.isReturn"
                :class="{ 'is-error': scope.row.showError && !scope.row[column.prop] }"
              />
              <el-date-picker
                v-else-if="column.prop === 'returnDate'"
                v-model="scope.row[column.prop]"
                type="date"
                placeholder="请选择"
                :disabled="!scope.row.isReturn"
                :class="{ 'is-error': scope.row.showError && !scope.row[column.prop] }"
              />
              <el-checkbox
                v-else-if="column.prop === 'isReturn'"
                v-model="scope.row[column.prop]"
              />
              <component v-else-if="column.render" :is="() => column.render(h, scope)" />
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="step === 2 || tableData.length === 1">
        <TableDescriptions :items="descItems" :items-per-row="4">
          <template #returnDateEdit>
            <el-date-picker
              v-model="detailInfo.returnDate"
              type="date"
              placeholder="请选择退货日期"
              :disabled="step !== 2 && tableData.length > 1"
              style="width: 100%"
              :class="{ 'is-error': requiredError.returnDate }"
              @change="requiredError.returnDate = false"
            />
          </template>
          <template #quantityEdit>
            <el-input
              v-model="detailInfo.quantity"
              placeholder="请输入"
              :disabled="step !== 2 && tableData.length > 1"
              style="width: 100%"
              :class="{ 'is-error': requiredError.quantity }"
              @change="requiredError.quantity = false"
            />
          </template>
          <template #piecesQtyEdit>
            <el-input
              v-model="detailInfo.piecesQty"
              placeholder="请输入"
              :disabled="step !== 2 && tableData.length > 1"
              style="width: 100%"
              :class="{ 'is-error': requiredError.piecesQty }"
              @change="requiredError.piecesQty = false"
            />
          </template>
          <template #storeStatusTag>
            <el-tag :type="detailInfo.storeStatusName === '已完结' ? 'success' : 'warning'">
              {{ detailInfo.storeStatusName || '-' }}
            </el-tag>
          </template>
          <template #returnStatusTag>
            <el-tag :type="detailInfo.stateName === '已完结' ? 'success' : 'warning'">
              {{ detailInfo.stateName || '-' }}
            </el-tag>
          </template>
          <template #memoEdit>
            <el-input
              v-model="detailInfo.memo"
              placeholder="请输入备注"
              :disabled="step !== 2 && tableData.length > 1"
              style="width: 100%; background: transparent; border: none"
              :input-style="{ border: 'none', background: 'transparent', boxShadow: 'none' }"
              :class="'desc-input-no-border'"
            />
          </template>
        </TableDescriptions>
      </div>
      <div class="text-center mt-20px">
        <el-button
          :disabled="tableLoading"
          type="primary"
          @click="handlePrev"
          v-if="step === 2 && tableData.length > 1"
          >上一步</el-button
        >

        <el-button
          :disabled="tableLoading || selectedRows.length !== 1"
          type="primary"
          @click="handleNext"
          v-if="step === 1 && tableData.length > 1"
        >
          下一步
        </el-button>
        <el-button
          :disabled="tableLoading"
          type="primary"
          @click="submitTable"
          v-if="step === 2 || tableData.length === 1"
          >确 定</el-button
        >
        <el-button @click="handleClose">取 消</el-button>
      </div>
    </div>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, h, reactive, computed } from 'vue'
import { getReturnBatchInfo } from '@/api/purchase/index'
import { createReturn } from '@/api/purchase/return/index'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import { ElTag } from 'element-plus'
import { useMessage } from '@/hooks/web/useMessage'

defineOptions({ name: 'ReturnOrder' })

// ====== 类型定义 ======
interface ReturnBatchInfo {
  materialCode: string
  materialName: string
  orderNo: string
  batchNum: string
  inventoryQty: number
  inventoryPiecesQty: number
  warehouseName: string
  supplierName: string
  brand: string
  model: string
  spec: string
  origin: string
}
interface TableRow extends ReturnBatchInfo {
  isReturn?: boolean
  returnDate: string | null
  quantity: string | null
  piecesQty: string | null
  showError?: boolean
}
interface DetailInfo {
  returnDate?: string
  returnNo?: string
  orderNo?: string
  batchNum?: string
  supplierName?: string
  materialCode?: string
  materialName?: string
  manufacturerName?: string
  manufacturerCode?: string
  freshTypeName?: string
  originTypeName?: string
  brand?: string
  model?: string
  spec?: string
  origin?: string
  warehouseName?: string
  warehouseNo?: string
  deliveryDate?: string
  storeStatusName?: string
  orderQty?: number
  orderPiecesQty?: number
  deliveryQty?: number
  deliveryPiecesQty?: number
  inventoryQty?: number
  inventoryPiecesQty?: number
  quantity?: number
  piecesQty?: number
  stateName?: string
  memo?: string
  actualQty?: number
  actualPiecesQty?: number
  unitName?: string
  piecesUnitName?: string
}

// ====== 响应式属性 ======
const dialogTableVisible = ref(false)
const tableLoading = ref(false)
const orderIds = ref<string[]>([])
const step = ref(1)
const tableRef = ref()
const tableData = ref<TableRow[]>([])
const selectedRows = ref<TableRow[]>([])
const detailInfo = reactive<DetailInfo>({})
const requiredError = reactive({
  returnDate: false,
  quantity: false,
  piecesQty: false
})
const message = useMessage()

// ====== 方法 ======
// 弹窗相关
const handleClose = () => {
  dialogTableVisible.value = false
  selectedRows.value = []
  Object.keys(detailInfo).forEach((key) => (detailInfo[key] = undefined))
  requiredError.returnDate = false
  requiredError.quantity = false
  requiredError.piecesQty = false
  step.value = 1
}

// 步骤切换
const handlePrev = () => {
  step.value = 1
}
const handleNext = () => {
  step.value = 2
}

// 校验
const validateForm = () => {
  let isValid = true
  if (!detailInfo.returnDate) {
    requiredError.returnDate = true
    isValid = false
  } else {
    requiredError.returnDate = false
  }
  if (!detailInfo.quantity) {
    requiredError.quantity = true
    isValid = false
  } else {
    requiredError.quantity = false
  }
  if (!detailInfo.piecesQty) {
    requiredError.piecesQty = true
    isValid = false
  } else {
    requiredError.piecesQty = false
  }
  return isValid
}

// 提交
const submitTable = async () => {
  if (!validateForm()) {
    message.error('请填写必填项')
    return
  }
  const tempData = {
    ...detailInfo,
    returnDate: detailInfo.returnDate ? dayjs(detailInfo.returnDate).format('YYYY-MM-DD') : ''
  }
  const params = {
    id: orderIds.value[0],
    batchInfoVOList: [tempData]
  }
  try {
    await createReturn(params)
    dialogTableVisible.value = false
    message.success('创建退货单成功')
  } catch (error) {
    console.error('退货失败:', error)
  }
}

// 表格多选
const handleSelect = (selection, row) => {
  if (selection.length > 1) {
    tableRef.value.clearSelection()
    tableRef.value.toggleRowSelection(row, true)
  }
}
const handleSelectionChange = (selection) => {
  if (selection.length === 1) {
    selectedRows.value = selection
    Object.assign(detailInfo, selection[0])
  }
}

// 数据获取
const getReturnBatch = async () => {
  try {
    const res = await getReturnBatchInfo({ id: orderIds.value[0] })
    if (
      res.length === 0 ||
      res.filter((item: ReturnBatchInfo) => item.inventoryQty > 0).length === 0
    ) {
      ElMessage.error('当前无库存，无需退货！')
      return
    } else {
      dialogTableVisible.value = true
    }
    tableData.value = res
      .filter((item: ReturnBatchInfo) => item.inventoryQty > 0) // 只有库存大于零的才展示出来
      .map((item: ReturnBatchInfo) => ({
        ...item,
        returnDate: null,
        quantity: null,
        piecesQty: null
      }))

    // 如果只有一条数据，自动设置选中状态并填充详情信息
    if (tableData.value.length === 1) {
      selectedRows.value = tableData.value
      Object.assign(detailInfo, tableData.value[0])
    }
  } catch (error) {
    console.error('获取退货单详情失败:', error)
  }
}

// 工具方法
const formatValue = (value, isInteger = false) => {
  if (value === null || value === undefined || value === '') return '-'
  if (isInteger) return Math.floor(Number(value))
  return Number(value).toFixed(2)
}

// 打开弹窗
const openDialog = (ids: string[]) => {
  orderIds.value = ids
  getReturnBatch()
}

defineExpose({ openDialog })

// 表格列配置
const columns = [
  {
    prop: 'materialCode',
    label: '物料编码',
    width: 100,
    align: 'center'
  },
  {
    prop: 'materialName',
    label: '物料名称',
    width: 100,
    align: 'center'
  },
  {
    prop: 'batchNum',
    label: '物料批次号',
    width: 200,
    align: 'center'
  },
  {
    prop: 'supplierName',
    label: '供应商名称',
    width: 150,
    align: 'center'
  },
  {
    prop: 'brand',
    label: '品牌',
    width: 80,
    align: 'center'
  },
  {
    prop: 'model',
    label: '型号',
    width: 80,
    align: 'center'
  },
  {
    prop: 'spec',
    label: '规格',
    width: 80,
    align: 'center'
  },
  {
    prop: 'origin',
    label: '产地',
    width: 80,
    align: 'center'
  },
  {
    prop: 'deliveryDate',
    label: '到货日期',
    width: 150,
    align: 'center'
  },
  {
    prop: 'warehouseName',
    label: '入库仓库',
    width: 150,
    align: 'center'
  },
  {
    prop: 'storeStatusName',
    label: '入库完结状态',
    width: 110,
    align: 'center',
    render: (h, { row }) =>
      h(
        ElTag,
        { type: row.storeStatusName === '已完结' ? 'success' : 'info' },
        () => row.storeStatusName || '-'
      )
  },
  {
    prop: 'inventoryQty',
    label: '库存数量',
    width: 110,
    align: 'center',
    className: 'purpleBg'
  },
  {
    prop: 'unitName',
    label: '数量单位',
    width: 110,
    align: 'center'
  },
  {
    prop: 'inventoryPiecesQty',
    label: '库存件数',
    width: 110,
    align: 'center',
    className: 'purpleBg'
  },
  {
    prop: 'piecesUnitName',
    label: '件数单位',
    width: 110,
    align: 'center'
  }
]

const descItems = computed(() => [
  {
    label: '退货日期',
    required: true,
    value: detailInfo.returnDate || '-',
    slot: 'returnDateEdit'
  },
  { label: '物料编码', value: detailInfo.materialCode || '-' },
  { label: '物料名称', value: detailInfo.materialName || '-' },
  { label: '物料批次号', value: detailInfo.batchNum || '-' },
  { label: '品牌', value: detailInfo.brand || '-' },
  { label: '型号', value: detailInfo.model || '-' },
  { label: '规格', value: detailInfo.spec || '-' },
  { label: '产地', value: detailInfo.origin || '-' },
  { label: '供应商名称', value: detailInfo.supplierName || '-' },
  { label: '到货日期', value: detailInfo.deliveryDate || '-' },
  { label: '入库仓库', value: detailInfo.warehouseName || '-' },
  {
    label: '入库完结状态',
    slot: 'storeStatusTag'
  },
  {
    label: `采购计划数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    value: formatValue(detailInfo.orderQty)
  },
  {
    label: `采购计划件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    value: formatValue(detailInfo.orderPiecesQty, true)
  },
  {
    label: `入库数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    value: formatValue(detailInfo.deliveryQty)
  },
  {
    label: `入库件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    value: formatValue(detailInfo.deliveryPiecesQty, true)
  },
  {
    label: `计划退货量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    required: true,
    value: formatValue(detailInfo.quantity),
    cellClass: 'desc-bg-light-yellow',
    slot: 'quantityEdit'
  },
  {
    label: `计划件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    required: true,
    value: formatValue(detailInfo.piecesQty, true),
    cellClass: 'desc-bg-light-yellow',
    slot: 'piecesQtyEdit'
  },
  {
    label: `库存数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    value: formatValue(detailInfo.inventoryQty)
  },
  {
    label: `库存件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    value: formatValue(detailInfo.inventoryPiecesQty, true)
  },
  { label: '备注', value: detailInfo.memo || '-', slot: 'memoEdit' }
])
</script>

<style scoped>
.tip {
  display: flex;
  align-items: center;
  padding-bottom: 10px;
}

.is-error {
  border-color: var(--el-color-danger) !important;
}

:deep(.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px var(--el-color-danger) inset !important;
}

.required-label {
  margin-right: 4px;
  color: var(--el-color-danger);
}

:deep(.required-column.el-table-fixed-column--right) {
  background-color: #fdf6ec;
}

:deep(.required-column.el-table-fixed-column--right .el-input__wrapper) {
  background-color: transparent;
}

:deep(.required-column.el-table-fixed-column--right .el-date-editor) {
  background-color: transparent;
}

:deep(.el-table .cell) {
  display: flex;
  justify-content: center;
  align-items: center;
}

:deep(.el-table .el-input) {
  width: 100%;
}

:deep(.el-table .el-date-editor) {
  width: 100%;
}

:deep(.greenBg) {
  background: #f0f9eb !important;
}

:deep(.blueBg) {
  background: #ebf3ff !important;
}

:deep(.yellowBg) {
  background: #fdf6ec !important;
}

:deep(.purpleBg) {
  background: #e6e6ff !important;
}

.current-row {
  background: #f5f7fa !important;
}

.desc-input-no-border .el-input__wrapper {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

:deep(.el-table__header .el-checkbox) {
  display: none !important;
}
</style>
