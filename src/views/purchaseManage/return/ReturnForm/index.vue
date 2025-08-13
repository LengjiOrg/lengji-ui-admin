<template>
  <Dialog width="70%" v-model="dialogVisible" title="采购退货单详情">
    <el-button @click="handlePrint" class="mb-10px" size="middle" type="primary" plain>
      <Icon class="mr-5px" icon="ep:printer" />
      打印退货单
    </el-button>
    <section-title>基础信息</section-title>
    <TableDescriptions
      :items="[
        { label: '退货日期', value: detailInfo.returnDate || '-' },
        { label: '退货单号', value: detailInfo.returnNo || '-' },
        { label: '采购订单号', value: detailInfo.orderNo || '-' },
        { label: '物料批次号', value: detailInfo.batchNum || '-' },
        { label: '供应商名称', value: detailInfo.supplierName || '-' },
        { label: '供应商编码', value: detailInfo.supplierName || '-' },
        { label: '物料编码', value: detailInfo.materialCode || '-' },
        { label: '物料名称', value: detailInfo.materialName || '-' },
        { label: '生产商名称', value: detailInfo.manufacturerName || '-' },
        { label: '生产商编码', value: detailInfo.manufacturerCode || '-' },
        { label: '鲜/冻品', value: detailInfo.freshTypeName || '-' },
        { label: '类别', value: detailInfo.originTypeName || '-' },
        { label: '品牌', value: detailInfo.brand || '-' },
        { label: '型号', value: detailInfo.model || '-' },
        { label: '规格', value: detailInfo.spec || '-' },
        { label: '产地', value: detailInfo.origin || '-' },
        { label: '入库仓库', value: detailInfo.warehouseName || '-' },
        { label: '仓库编码', value: detailInfo.warehouseNo || '-' },
        { label: '到货日期', value: detailInfo.deliveryDate || '-' },
        {
          label: '入库完结状态',
          slot: 'storeStatusTag'
        },
        {
          label: `采购计划数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
          value: formatValue(detailInfo.orderQuantity)
        },
        {
          label: `采购计划件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
          value: formatValue(detailInfo.orderPiecesQty, true)
        },
        {
          label: `入库数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
          value: formatValue(detailInfo.inventoryQty)
        },
        {
          label: `入库件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
          value: formatValue(detailInfo.inventoryPiecesQty, true)
        },
        {
          label: `库存数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
          value: formatValue(detailInfo.inventoryQty)
        },
        {
          label: `库存件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
          value: formatValue(detailInfo.inventoryPiecesQty, true)
        },
        {
          label: `计划退货量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
          value: formatValue(detailInfo.quantity),
          cellClass: 'desc-bg-light-yellow'
        },
        {
          label: `计划退货件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
          value: formatValue(detailInfo.piecesQty, true),
          cellClass: 'desc-bg-light-yellow'
        },
        {
          label: '退货完结状态',
          slot: 'returnStatusTag'
        },
        { label: '备注', value: detailInfo.memo || '-' },
        {
          label: `实退数量${detailInfo.unitName ? `(${detailInfo.unitName})` : ''}`,
          value: formatValue(detailInfo.actualQty),
          cellClass: 'desc-bg-deep-yellow'
        },
        {
          label: `实退件数${detailInfo.piecesUnitName ? `(${detailInfo.piecesUnitName})` : ''}`,
          value: formatValue(detailInfo.actualPiecesQty, true),
          cellClass: 'desc-bg-deep-yellow'
        }
      ]"
      :items-per-row="4"
    >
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
    </TableDescriptions>
    <section-title>称重明细</section-title>
    <div>
      <el-table
        :data="detailInfo.weightDetailsDOList"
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
        <el-table-column prop="scaleTime" label="称重时间" width="250">
          <template #default="scope">
            {{ formatDate(scope.row.scaleTime) }}
          </template>
        </el-table-column>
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
import { ref } from 'vue'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as UserApi from '@/api/system/user'
import { useProcessInstance } from '@/hooks/useProcessInstance'
import { getReturnDetail } from '@/api/purchase/return'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import { TableDescriptions } from '@/components/TableDescriptions'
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

const bindForm = reactive({
  deliveryDate: '',
  actualQty: '',
  actualPiecesQty: '',
  warehouseNo: ''
})

const detailInfo = ref({})
// 获取详情
const getDetail = () => {
  try {
    getReturnDetail(props.detailId).then((res) => {
      detailInfo.value = res
      Object.assign(bindForm, {
        brand: res.brand,
        model: res.model,
        spec: res.spec,
        origin: res.origin,
        actualQty: res.actualQty,
        actualPiecesQty: res.actualPiecesQty,
        warehouseNo: res.warehouseNo,
        description: res.description,
        deliveryDate: res.deliveryDate
      })
    })
  } catch (error) {
    ElMessage.error(error.message)
  }
}
const mode = ref('')
const open = async (type) => {
  mode.value = type
  dialogVisible.value = true

  nextTick(() => {
    getDetail()
  })
}
defineExpose({ open })

const {
  processInstanceLoading,
  processInstance,
  processDefinition,
  operationButtonRef,
  activityNodes,
  userOptions,
  fApi,
  writableFields,
  BusinessFormComponent,
  getApprovalDetail,
  initUserOptions
} = useProcessInstance()

const formData = ref({
  arrivalDate: '',
  materialCode: '',
  materialName: '',
  supplierName: '',
  spec: '',
  model: '',
  purchaseOrderNo: '',
  documentStatus: '',
  brand: '',
  origin: '',
  arrivalQuantity: '',
  arrivalPiecesQty: '',
  warehouseName: '',
  inboundQuantity: '',
  inboundPiecesQty: '',
  inboundCompletionStatus: '',
  inventoryPiecesQty: '',
  inventorQty: ''
})

const resetForm = () => {
  formData.value = {
    arrivalDate: '',
    materialCode: '',
    materialName: '',
    supplierName: '',
    spec: '',
    model: '',
    purchaseOrderNo: '',
    documentStatus: '',
    brand: '',
    origin: '',
    arrivalQuantity: '',
    arrivalPiecesQty: '',
    warehouseName: '',
    inboundQuantity: '',
    inboundPiecesQty: '',
    inboundCompletionStatus: '',
    inventoryPiecesQty: '',
    inventorQty: ''
  }
}

const handlePrint = () => {
  // http://192.168.5.151:48080/jmreport/index/1091233978166157312?token=dcf49e9035fa4425872cd3afc81c675e

  window.open(
    `${import.meta.env.VITE_RETURN_BASE_URL}&id=${props.detailId}`,
    '_blank',
    'noopener,noreferrer'
  )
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

function formatDate(val) {
  if (!val) return ''
  // 兼容时间戳和字符串
  const date = typeof val === 'number' || /^\d+$/.test(val) ? Number(val) : val
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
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
