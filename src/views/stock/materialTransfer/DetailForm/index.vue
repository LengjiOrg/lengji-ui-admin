<template>
  <Dialog width="70%" v-model="dialogVisible" title="调拨单详情">
    <section-title>基础信息</section-title>
    <TableDescriptions
      :items="[
        { label: '调拨日期', value: detailInfo.transferDate || '-' },
        { label: '调拨单号', value: detailInfo.transferNo || '-' },
        { label: '调拨状态', value: detailInfo.stateName || '-', slot: 'statusTag' },
        { label: '备注', value: detailInfo.memo || '-' },

        { label: '物料编码', value: detailInfo.materialCode || '-' },
        { label: '物料名称', value: detailInfo.materialName || '-' },
        { label: '物料批次号', value: detailInfo.batchNum || '-', span: 2 },

        { label: '供应商名称', value: detailInfo.supplierName || '-' },
        { label: '供应商编码', value: detailInfo.supplierCode || '-' },
        { label: '生产商名称', value: detailInfo.manufacturerName || '-' },
        { label: '生产商编码', value: detailInfo.manufacturerCode || '-' },
        { label: '品牌', value: detailInfo.brand || '-' },
        { label: '型号', value: detailInfo.model || '-' },
        { label: '规格', value: detailInfo.spec || '-' },
        { label: '产地', value: detailInfo.origin || '-' },
        { label: '调拨出库仓库', value: detailInfo.warehouseFromName || '-' },
        { label: '调拨出库仓库编码', value: detailInfo.warehouseFrom || '-' },
        { label: '调拨入库仓库', value: detailInfo.warehouseToName || '-' },
        { label: '调拨入库仓库编码', value: detailInfo.warehouseTo || '-' },

        { label: '库存数量', value: formatValue(detailInfo.inventoryQty) },
        { label: '库存件数', value: formatValue(detailInfo.inventoryPiecesQty, true) },
        {
          label: `计划调拨数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
          value: formatValue(detailInfo.quantity)
        },
        {
          label: `计划调拨件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
          value: formatValue(detailInfo.piecesQty, true)
        },
        {
          label: `实际调拨数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
          value: formatValue(detailInfo.actualQty)
        },
        {
          label: `实际调拨件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
          value: formatValue(detailInfo.actualPiecesQty, true)
        },
        {
          label: `调拨差异数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''} `,
          value: formatValue(detailInfo.qtyDiff, true)
        },

        { label: '修改人', value: detailInfo.updater || '-' },
        { label: '创建人', value: detailInfo.creator || '-' },
        { label: '修改时间', value: detailInfo.updateTime || '-' },
        { label: '创建时间', value: detailInfo.createTime || '-' }
      ]"
      :items-per-row="4"
    >
      <template #statusTag>
        <el-tag :type="TYPE_STATE_MAP[detailInfo.state]">
          {{ detailInfo.stateName || '-' }}
        </el-tag>
      </template>
    </TableDescriptions>
    <section-title>称重明细</section-title>
    <div>
      <el-table
        :data="detailInfo.weightDetails"
        border
        style="width: 100%"
        show-summary
        :summary-method="getSummaries"
      >
        <el-table-column type="index" width="60" label="" />
        <el-table-column
          prop="netWeight"
          :label="`数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`"
          width="120"
        >
          <template #default="scope">
            {{ formatValue(scope.row.netWeight) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="piecesQty"
          :label="`件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`"
          width="120"
        >
          <template #default="scope">
            {{ formatValue(scope.row.piecesQty, true) }}
          </template>
        </el-table-column>
        <el-table-column prop="tareTrolley" label="皮重(kg)" width="120">
          <template #default="scope">
            {{ formatValue(scope.row.tareTrolley) }}
          </template>
        </el-table-column>
        <el-table-column prop="tarePackage" label="包装皮重(kg)" width="120">
          <template #default="scope">
            {{ formatValue(scope.row.tarePackage) }}
          </template>
        </el-table-column>
        <el-table-column prop="scaleTime" label="称重时间" width="250" />
        <el-table-column prop="operatorId" label="操作员" width="180" />
        <el-table-column prop="scaleCode" label="秤编号" width="180" />
      </el-table>
    </div>
    <template #footer>
      <div class="dialog-footer text-center">
        <el-button @click="dialogVisible = false">返回</el-button>
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { getTransferInfo } from '@/api/stock/materialTransfer'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import { TableDescriptions } from '@/components/TableDescriptions'
import { TYPE_STATE_MAP } from '../constant'

import dayjs from 'dayjs'

// 格式化数值，空值显示"-"
const formatValue = (value, isInteger = false) => {
  if (value === null || value === undefined || value === '') {
    return '-'
  }
  if (isInteger) {
    return Math.floor(Number(value))
  }
  return Number(value).toFixed(2)
}

defineOptions({
  name: 'ReturnForm'
})
const props = defineProps({
  detailId: {
    type: String
  }
})
const dialogVisible = ref(false)

const detailInfo = ref({})
// 获取详情
const getDetail = async () => {
  try {
    getTransferInfo({ id: props.detailId }).then((res) => {
      detailInfo.value = res
    })
  } catch (error) {
    ElMessage.error(error.message)
  }
}
const open = async (type) => {
  await getDetail()
  dialogVisible.value = true
}
defineExpose({ open })

// 监听弹窗关闭，重置状态
watch(dialogVisible, (newVal) => {
  if (!newVal) {
    // 弹窗关闭时重置状态
    detailInfo.value = {}
    resetForm()
  }
})

const formData = ref({
  transferDate: '',
  transferNo: '',
  stateName: '',
  memo: '',
  materialCode: '',
  materialName: '',
  batchNum: '',
  supplierName: '',
  supplierCode: '',
  manufacturerName: '',
  manufacturerCode: '',
  brand: '',
  model: '',
  spec: '',
  origin: '',
  warehouseFromName: '',
  warehouseFrom: '',
  warehouseToName: '',
  warehouseTo: '',
  inventoryQty: '',
  inventoryPiecesQty: '',
  quantity: '',
  piecesQty: '',
  actualQty: '',
  actualPiecesQty: '',
  unitName: '',
  piecesUnitName: '',
  updater: '',
  creator: '',
  updateTime: '',
  createTime: ''
})

const resetForm = () => {
  formData.value = {
    transferDate: '',
    transferNo: '',
    stateName: '',
    memo: '',
    materialCode: '',
    materialName: '',
    batchNum: '',
    supplierName: '',
    supplierCode: '',
    manufacturerName: '',
    manufacturerCode: '',
    brand: '',
    model: '',
    spec: '',
    origin: '',
    warehouseFromName: '',
    warehouseFrom: '',
    warehouseToName: '',
    warehouseTo: '',
    inventoryQty: '',
    inventoryPiecesQty: '',
    quantity: '',
    piecesQty: '',
    actualQty: '',
    actualPiecesQty: '',
    unitName: '',
    piecesUnitName: '',
    updater: '',
    creator: '',
    updateTime: '',
    createTime: ''
  }
}

// 合计行方法
function getSummaries(param) {
  const { columns, data } = param
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (['netWeight', 'tareTrolley', 'tarePackage'].includes(column.property)) {
      const values = data.map((item) => Number(item[column.property]) || 0)
      const sum = values.reduce((prev, curr) => prev + curr, 0)
      sums[index] = sum === 0 ? '-' : sum.toFixed(2)
    } else if (column.property === 'piecesQty') {
      const values = data.map((item) => Number(item[column.property]) || 0)
      const sum = values.reduce((prev, curr) => prev + curr, 0)
      sums[index] = sum === 0 ? '-' : Math.floor(sum)
    } else {
      sums[index] = ''
    }
  })
  return sums
}
</script>

<style scoped>
.form-container {
  padding: 20px;
}

.red {
  color: var(--el-color-danger);
}
</style>
