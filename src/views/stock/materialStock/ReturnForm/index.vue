<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1200px" @close="resetForm">
    <TableDescriptions :items="descItems" :items-per-row="4">
      <template #returnDateEdit>
        <el-date-picker
          v-model="detailInfo.returnDate"
          type="date"
          placeholder="请选择退货日期"
          style="width: 100%"
          :class="{ 'is-error': requiredError.returnDate }"
          @change="requiredError.returnDate = false"
        />
      </template>
      <template #quantityEdit>
        <el-input
          v-model="detailInfo.quantity"
          placeholder="请输入"
          style="width: 100%"
          :class="{ 'is-error': requiredError.quantity }"
          @input="requiredError.quantity = false"
        />
      </template>
      <template #piecesQtyEdit>
        <el-input
          v-model="detailInfo.piecesQty"
          placeholder="请输入"
          style="width: 100%"
          :class="{ 'is-error': requiredError.piecesQty }"
          @input="requiredError.piecesQty = false"
        />
      </template>
      <template #storeStatusTag>
        <el-tag :type="detailInfo.storeStatusName === '已完结' ? 'success' : 'warning'">
          {{ detailInfo.storeStatusName || '-' }}
        </el-tag>
      </template>
      <template #memoEdit>
        <el-input
          v-model="detailInfo.memo"
          placeholder="请输入"
          style="width: 100%; background: transparent; border: none"
          :input-style="{ border: 'none', background: 'transparent', boxShadow: 'none' }"
          :class="'desc-input-no-border'"
        />
      </template>
    </TableDescriptions>
    <template #footer>
      <div class="text-center">
        <el-button type="primary" @click="submitTable">确 定</el-button>
        <el-button @click="handleCancel">取 消</el-button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useMessage } from '@/hooks/web/useMessage'
import { createReturn } from '@/api/purchase/return/index'
import dayjs from 'dayjs'

interface DetailInfo {
  returnDate?: string
  memo?: string
  storeStatusName?: string
  materialCode?: string
  materialName?: string
  batchNum?: string
  brand?: string
  model?: string
  spec?: string
  origin?: string
  supplierName?: string
  supplierCode?: string
  manufacturerName?: string
  manufacturerCode?: string
  deliveryDate?: string
  deliveryNo?: string
  warehouseName?: string
  warehouseNo?: string
  storeStatus?: string
  purchaseQuantity?: number
  purchasePiecesQty?: number
  actualQty?: number
  actualPiecesQty?: number
  quantity?: number
  unitName?: string
  piecesQty?: number
  piecesUnitName?: string
  inventoryQty?: number
  inventoryPiecesQty?: number
}

const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('创建采购退货单')

const detailInfo = reactive<DetailInfo>({})
const requiredError = reactive({
  returnDate: false,
  quantity: false,
  piecesQty: false
})

const open = async (data?: any) => {
  const { quantity, piecesQty, ...restData } = data
  const tempData = {
    inventoryQty: quantity,
    inventoryPiecesQty: piecesQty,
    ...restData
  }
  Object.assign(detailInfo, tempData || {})
  dialogVisible.value = true
}

// 工具方法
const formatValue = (value, isInteger = false) => {
  if (value === null || value === undefined || value === '') value = 0
  if (isInteger) return Math.floor(Number(value))
  return Number(value).toFixed(2)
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
  const tempParam = {
    returnDate: detailInfo.returnDate ? dayjs(detailInfo.returnDate).format('YYYY-MM-DD') : '',
    materialCode: detailInfo.materialCode,
    materialName: detailInfo.materialName,
    batchNum: detailInfo.batchNum,
    brand: detailInfo.brand,
    model: detailInfo.model,
    spec: detailInfo.spec,
    origin: detailInfo.origin,
    supplierCode: detailInfo.supplierCode,
    supplierName: detailInfo.supplierName,
    manufacturerName: detailInfo.manufacturerName,
    manufacturerCode: detailInfo.manufacturerCode,
    deliveryQty: detailInfo.actualQty,
    deliveryPiecesQty: detailInfo.actualPiecesQty,
    deliveryDate: detailInfo.deliveryDate,
    deliveryNo: detailInfo.deliveryNo,
    warehouseName: detailInfo.warehouseName,
    warehouseNo: detailInfo.warehouseNo,
    storeStatus: detailInfo.storeStatus,
    storeStatusName: detailInfo.storeStatusName,
    orderQty: detailInfo.purchaseQuantity,
    orderPiecesQty: detailInfo.purchasePiecesQty,
    inventoryQty: detailInfo.inventoryQty,
    unitName: detailInfo.unitName,
    inventoryPiecesQty: detailInfo.inventoryPiecesQty,
    piecesUnitName: detailInfo.piecesUnitName,
    quantity: detailInfo.quantity,
    piecesQty: detailInfo.piecesQty,
    memo: detailInfo.memo
  }
  const params = {
    batchInfoVOList: [tempParam]
  }
  try {
    await createReturn(params)
    dialogVisible.value = false
    message.success('创建退货单成功')
  } catch (error) {
    console.error('创建退货单失败:', error)
  }
}

const descItems = computed(() => [
  {
    label: '退货日期',
    required: true,
    value: detailInfo?.returnDate || '-',
    slot: 'returnDateEdit',
    cellClass: 'desc-bg-light-yellow'
  },
  { label: '物料编码', value: detailInfo?.materialCode || '-' },
  { label: '物料名称', value: detailInfo?.materialName || '-' },
  { label: '物料批次号', value: detailInfo?.batchNum || '-' },
  { label: '品牌', value: detailInfo?.brand || '-' },
  { label: '型号', value: detailInfo?.model || '-' },
  { label: '规格', value: detailInfo?.spec || '-' },
  { label: '产地', value: detailInfo?.origin || '-' },
  { label: '供应商名称', value: detailInfo?.supplierName || '-' },
  { label: '到货日期', value: detailInfo?.deliveryDate || '-' },
  { label: '入库仓库', value: detailInfo?.warehouseName || '-' },
  {
    label: '入库完结状态',
    slot: 'storeStatusTag'
  },
  {
    label: `采购计划数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    value: formatValue(detailInfo?.purchaseQuantity)
  },
  {
    label: `采购计划件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    value: formatValue(detailInfo?.purchasePiecesQty, true)
  },
  {
    label: `入库数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    value: formatValue(detailInfo?.actualQty)
  },
  {
    label: `入库件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    value: formatValue(detailInfo?.actualPiecesQty, true)
  },
  {
    label: `计划退货量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    required: true,
    value: formatValue(detailInfo?.quantity),
    cellClass: 'desc-bg-light-yellow',
    slot: 'quantityEdit'
  },
  {
    label: `计划件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    required: true,
    value: formatValue(detailInfo?.piecesQty, true),
    cellClass: 'desc-bg-light-yellow',
    slot: 'piecesQtyEdit'
  },
  {
    label: `库存数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    value: formatValue(detailInfo?.inventoryQty)
  },
  {
    label: `库存件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    value: formatValue(detailInfo?.inventoryPiecesQty, true)
  },
  {
    label: '备注',
    value: detailInfo?.memo || '-',
    slot: 'memoEdit',
    cellClass: 'desc-bg-light-yellow'
  }
])

const resetForm = () => {
  Object.keys(detailInfo).forEach((key) => {
    // @ts-ignore
    detailInfo[key] = undefined
  })
  Object.keys(requiredError).forEach((key) => {
    // @ts-ignore
    requiredError[key] = false
  })
  dialogTitle.value = '创建采购退货单'
}

const handleCancel = () => {
  dialogVisible.value = false
  resetForm()
}

defineExpose({ open })
</script>

<style scoped>
.is-error {
  border-color: var(--el-color-danger) !important;
}

:deep(.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px var(--el-color-danger) inset !important;
}

.desc-input-no-border .el-input__wrapper {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}
</style>
