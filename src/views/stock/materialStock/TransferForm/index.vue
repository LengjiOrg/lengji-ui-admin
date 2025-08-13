<template>
  <Dialog v-model="dialogVisible" title="创建调拨计划单" width="1200px" @close="resetForm">
    <TableDescriptions :items="descItems" :items-per-row="3">
      <template #transferDateEdit>
        <el-date-picker
          v-model="detailInfo.transferDate"
          type="date"
          placeholder="请选择调拨日期"
          style="width: 100%"
          :class="{ 'is-error': requiredError.transferDate }"
          @change="requiredError.transferDate = false"
        />
      </template>
      <template #quantityEdit>
        <el-input
          v-model="detailInfo.quantity"
          placeholder="请输入"
          style="width: 100%"
          :class="{ 'is-error': requiredError.quantity }"
          @change="requiredError.quantity = false"
        />
      </template>
      <template #piecesQtyEdit>
        <el-input
          v-model="detailInfo.piecesQty"
          placeholder="请输入"
          style="width: 100%"
          :class="{ 'is-error': requiredError.piecesQty }"
          @change="requiredError.piecesQty = false"
        />
      </template>
      <template #warehouseEdit>
        <el-select
          v-model="detailInfo.warehouseTo"
          placeholder="请选择"
          style="width: 100%"
          :class="{ 'is-error': requiredError.warehouseTo }"
          @change="requiredError.warehouseTo = false"
        >
          <el-option
            v-for="item in warehouseOptions"
            :key="item.warehouseNo || item.warehouseNo"
            :label="item.name || item.warehouseName"
            :value="item.warehouseNo || item.warehouseNo"
          />
        </el-select>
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
import { ref, reactive } from 'vue'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'
import { createTransfer } from '@/api/stock/materialTransfer/index'
import { WarehouseApi } from '@/api/base/warehouse'
import dayjs from 'dayjs'
interface DetailInfo {
  id?: string
  transferDate?: string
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
  inventoryQty?: number
  inventoryPiecesQty?: number
  quantity?: number
  piecesQty?: number
  stateName?: string
  memo?: string
  actualQty?: number
  actualPiecesQty?: number
  warehouseTo?: string
  unitName?: string
  piecesUnitName?: string
  warehouseToName?: string
}
const message = useMessage()
const { t } = useI18n()
const dialogVisible = ref(false)
const emit = defineEmits(['success'])

const detailInfo = reactive<DetailInfo>({})
const warehouseOptions = ref<any[]>([])
const requiredError = reactive({
  transferDate: false,
  quantity: false,
  piecesQty: false,
  warehouseTo: false
})

const open = async (data?: any) => {
  const { quantity, piecesQty, ...restData } = data
  const tempData = {
    inventoryQty: quantity,
    inventoryPiecesQty: piecesQty,
    ...restData
  }
  Object.assign(detailInfo, tempData || {})
  getWarehouse()
  dialogVisible.value = true
}

const getWarehouse = async () => {
  try {
    const res = await WarehouseApi.getWarehousePage({})
    warehouseOptions.value = res.list.filter((item) => item.warehouseNo !== detailInfo.warehouseNo)
  } catch (error: any) {
    console.error('获取仓库列表失败', error.message)
  }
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
  if (!detailInfo.transferDate) {
    requiredError.transferDate = true
    isValid = false
  } else {
    requiredError.transferDate = false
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

  if (!detailInfo.warehouseTo) {
    requiredError.warehouseTo = true
    isValid = false
  } else {
    requiredError.warehouseTo = false
  }
  return isValid
}

// 提交
const submitTable = async () => {
  if (!validateForm()) {
    message.error('请填写必填项')
    return
  }
  const params = {
    id: detailInfo.id,
    transferDate: detailInfo.transferDate
      ? dayjs(detailInfo.transferDate).format('YYYY-MM-DD')
      : '',
    materialCode: detailInfo.materialCode,
    materialName: detailInfo.materialName,
    batchNum: detailInfo.batchNum,
    supplierName: detailInfo.supplierName,
    brand: detailInfo.brand,
    model: detailInfo.model,
    spec: detailInfo.spec,
    origin: detailInfo.origin,
    inventoryQuantity: detailInfo.inventoryQty,
    inventoryPiecesQty: detailInfo.inventoryPiecesQty,
    warehouseFrom: detailInfo.warehouseNo,
    warehouseFromName: detailInfo.warehouseName,
    quantity: detailInfo.quantity,
    unitName: detailInfo.unitName || '',
    piecesQty: detailInfo.piecesQty,
    piecesUnitName: detailInfo.piecesUnitName || '',
    warehouseTo: detailInfo.warehouseTo,
    memo: detailInfo.memo
  }
  try {
    await createTransfer(params)
    dialogVisible.value = false
    message.success('创建调拨单成功')
  } catch (error) {
    console.error('创建调拨单失败:', error)
  }
}

const descItems = computed(() => [
  {
    label: '调拨日期',
    required: true,
    value: detailInfo?.transferDate || '-',
    slot: 'transferDateEdit',
    cellClass: 'desc-bg-light-yellow'
  },
  { label: '物料编码', value: detailInfo?.materialCode || '-' },
  { label: '物料名称', value: detailInfo?.materialName || '-' },
  { label: '物料批次号', value: detailInfo?.batchNum || '-' },
  { label: '供应商名称', value: detailInfo?.supplierName || '-' },
  { label: '品牌', value: detailInfo?.brand || '-' },
  { label: '型号', value: detailInfo?.model || '-' },
  { label: '规格', value: detailInfo?.spec || '-' },
  { label: '产地', value: detailInfo?.origin || '-' },

  {
    label: `库存数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    value: formatValue(detailInfo?.inventoryQty)
  },
  {
    label: `库存件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    value: formatValue(detailInfo?.inventoryPiecesQty, true)
  },
  { label: '调拨出库仓库', value: detailInfo?.warehouseName || '-' },
  {
    label: `计划调拨数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
    required: true,
    value: formatValue(detailInfo?.quantity),
    cellClass: 'desc-bg-light-yellow',
    slot: 'quantityEdit'
  },
  {
    label: `计划调拨件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
    required: true,
    value: formatValue(detailInfo?.piecesQty, true),
    cellClass: 'desc-bg-light-yellow',
    slot: 'piecesQtyEdit'
  },
  {
    label: '调拨入库仓库',
    required: true,
    value: formatValue(detailInfo?.warehouseTo, true),
    cellClass: 'desc-bg-light-yellow',
    slot: 'warehouseEdit'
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
}

const handleCancel = () => {
  dialogVisible.value = false
  resetForm()
}

defineExpose({ open })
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

:deep(.is-error .el-select__wrapper) {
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
