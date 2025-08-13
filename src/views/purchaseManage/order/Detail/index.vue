<template>
  <div class="title">
    <span class="title-line"></span>
    <span class="title-text">订单基本信息</span>
  </div>
  <el-form :inline="true" class="-mb-15px demo-form-inline" label-width="100">
    <el-form-item label="采购日期:">
      {{ detailForm?.orderDate }}
    </el-form-item>
    <el-form-item label="采购订单号:">
      {{ detailForm?.orderNo }}
    </el-form-item>
    <el-form-item label="订单类型:">
      <!-- {{ detailForm?.orderType }} -->
      <el-select v-model="detailForm.orderType" disabled>
        <el-option
          v-for="option in props.orderType"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="订单结算方式:">
      <!-- {{ detailForm?.settlementType }} -->
      <el-select v-model="detailForm.settlementType" disabled>
        <el-option
          v-for="option in props.settlementType"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="制单人:">
      {{ detailForm?.creator }}
    </el-form-item>
    <el-form-item label="供应商名称:">
      <span class="nowrap-text">{{ supplierName }}</span>
      <!-- <el-select v-model="detailForm.supplierCode" disabled class="full-label-select">
        <el-option
          v-for="option in props.supplier"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        ><span style="white-space: pre-wrap;">{{ option.label }}</span></el-option>
      </el-select> -->
    </el-form-item>
    <el-form-item label="供应商编码:">
      {{ detailForm?.supplierCode }}
    </el-form-item>
    <el-form-item label="订单状态:">
      {{ detailForm?.stateName }}
    </el-form-item>
    <el-form-item label="审核状态:">
      {{ detailForm?.auditStatusName }}
    </el-form-item>
  </el-form>
  <div class="material-info mb-10px">
    <div class="title">
      <span class="title-line"></span>
      <span class="title-text">采购物料信息</span>
    </div>

    <div class="custom-table">
      <div class="table-header">
        <div
          class="header-cell"
          v-for="column in columns"
          :style="{ width: column.width || '100px' }"
          :key="column.prop"
          >{{ column.label }}</div
        >
      </div>
      <div class="table-body-box">
        <div v-for="(row, index) in detailForm?.detailVOList" :key="index" class="table-body">
          <div
            class="body-cell"
            :style="{ width: column.width || '100px' }"
            v-for="column in columns"
            :key="column.prop"
          >
            {{ row[column.prop] }}
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="process-container" v-if="props.processInstanceId" loading="processInstanceLoading">
    <div class="title">
      <span class="title-line"></span>
      <span class="title-text">流程状态</span>
    </div>
    <ProcessInstanceTimeline :activity-nodes="activityNodes" />
    <div v-if="isAuth" class="b-t-solid border-t-1px border-[var(--el-border-color)]">
      <!-- 操作栏按钮 -->
      <ProcessInstanceOperationButton
        ref="operationButtonRef"
        :process-instance="processInstance"
        :process-definition="processDefinition"
        :userOptions="userOptions"
        :normal-form-api="fApi"
        :writable-fields="writableFields"
        @success="refresh"
      />
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { reactive } from 'vue'
import { CirclePlusFilled, RemoveFilled } from '@element-plus/icons-vue'
import { getOrderDetails, queryDictData } from '@/api/purchase'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as UserApi from '@/api/system/user'
import { useProcessInstance } from '@/hooks/useProcessInstance'

defineOptions({
  name: 'OrderDetail'
})
const emit = defineEmits(['refresh-list'])
const props = defineProps({
  orderId: {
    type: String
  },
  orderType: { type: Array },
  settlementType: { type: Array },
  supplier: { type: Array },
  detailType: {
    type: String
  },
  processInstanceId: { type: String }
})
const codeList = ref([])
const allColumns = [
  { label: '物料编码', prop: 'materialCode', type: 'text', required },
  {
    label: '物料名称',
    prop: 'materialName',
    type: 'select',
    disable: true,
    required,
    width: '170px'
  },
  { label: '鲜/冻品', prop: 'freshType', type: 'select', required },
  { label: '类别', prop: 'originType', type: 'select', required },
  { label: '生产商名称', prop: 'manufacturerName', type: 'select', required, options: props.supplier },
  { label: '生产商编码', prop: 'manufacturerCode', type: 'text', required },
  { label: '品牌', prop: 'brand', type: 'select', required },
  { label: '型号', prop: 'model', type: 'select', required },
  { label: '规格', prop: 'spec', type: 'select', required },
  { label: '产地', prop: 'origin', type: 'select', required },
  { label: '计划数量', prop: 'quantity', type: 'number', required },
  // { label: '到货数量', prop: 'arrivalQuantity', type: 'number', required },
  { label: '数量单位', prop: 'unitName', type: 'select', required },
  { label: '计划件数', prop: 'piecesQty', type: 'input', required },
  { label: '件数单位', prop: 'piecesUnitName', type: 'select', required },
  { label: '计划到货日期', prop: 'arrivalDate', type: 'date', width: '150px', required },

  { label: '单价（含税）', prop: 'taxPrice', type: 'number', required },
  { label: '总金额（含税）', prop: 'totalPriceIncludeTax', type: 'text', required },
  { label: '税率（%）', prop: 'taxRate', type: 'number', required },
  { label: '总金额（不含税）', prop: 'totalPriceExcludeTax', type: 'text', required },
  { label: '税金', prop: 'tax', type: 'text' },
  { label: '备注', prop: 'description', type: 'textarea', width: '150px' }
]
const columns = ref(allColumns)
// 根据订单类型更新列
const updateColumnsByOrderType = (orderType) => {
  let filteredColumns
  if (orderType === '1') {
    filteredColumns = allColumns
  } else if (orderType === '2') {
    filteredColumns = allColumns.filter(col => col.prop !== 'freshType')
  } else {
    filteredColumns = allColumns.filter(col => !['freshType', 'originType'].includes(col.prop))
  }

  columns.value = filteredColumns
}
const detailForm = ref({})
// 采购物料信息
const materialRows = ref([
  {
    selected: false,
    materialCode: '',
    materialName: '',
    quantity: '',
    piecesQty: '',
    arrivalDate: '',
    arrivalQuantity: '',
    arrivalPiecesQty: '',
    piecesUnitName: '',
    brand: '',
    model: '',
    spec: '',
    origin: '',
    description: ''
  }
])
const allTypeList = ref({})
const allTypeListFlap = ref([])
const typeList = ref([])

const isAuth = computed(() => props.detailType === 'auth')
const supplierName = computed(() => {
  const found = props.supplier?.find(item => item.value === detailForm.value.supplierCode)
  return found?.label || ''
})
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

// 获取鲜冻品对应的类别列表
const getTypeList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_origin_type',
      pageNo: 1,
      pageSize: 100
    })
    const groupedData = res.list.reduce((acc, item) => {
      const { remark } = item
      if (!acc[remark]) {
        acc[remark] = []
      }
      acc[remark].push({ ...item, remark, id: item.id })
      return acc
    }, {})
    allTypeList.value = groupedData
    allTypeListFlap.value = res.list
  } catch (error) {
    console.error('获取列表失败:', error)
  }
}
// 获取鲜冻品
const getFrozenList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_fresh_type',
      pageNo: 1,
      pageSize: 100
    })
    // 遍历列表调用获取类型列表
    // res.list.forEach(async (item) => {
    // for (const item of res.list) {
    await getTypeList()
    // }
    typeList.value = res.list
  } catch (error) {
    console.error('获取鲜冻品列表失败:', error)
  }
}
// 获取订单详情
const getOrderDetail = async () => {
  try {
    const res = await getOrderDetails({
      id: props.orderId
    })
    res.detailVOList.forEach((item) => {
      // item.originType =
      //   allTypeList.value[item.freshType]?.find((type) => type.value === item.originType)?.label ||
      //   ''      
      item.originType = allTypeListFlap.value?.find((type) => type.value === item.originType)?.label || ''      
      item.freshTypeCode = item.freshType
      item.freshType = typeList.value?.find((type) => type.value === item.freshType)?.label || ''
    })
    detailForm.value = res
    updateColumnsByOrderType(res.orderType)
  } catch (error) {
    console.error('获取订单列表失败:', error)
  }
}

/**
 * 操作成功后刷新
 */
const refresh = () => {
  // 关闭弹窗
  emit('refresh-list')
}

onMounted(async () => {
  await getFrozenList()
  getOrderDetail()
  if (props.processInstanceId) {
    getApprovalDetail(props.processInstanceId)
    // 获得用户列表
    initUserOptions()
  }
})
</script>
<style scoped lang="scss">
.demo-form-inline .el-input {
  --el-input-width: 220px;
}

.demo-form-inline .el-select {
  --el-select-width: 220px;
}
.demo-form-inline :deep(.el-form-item__content) {
  width: 160px;
}
.title {
  display: flex;
  margin-bottom: 10px;
  font-size: 15px;
  font-weight: 600;
  align-items: center;
}

.title-line {
  display: inline-block;
  width: 4px;
  height: 15px;
  margin-right: 8px;
  background: var(--el-color-primary);
  border-radius: 4px;
}

.btns {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.custom-table {
  overflow-x: auto;

  .table-header,
  .table-body {
    display: flex;
    width: 100%;

    .header-cell,
    .body-cell {
      width: 100px;
      padding: 10px 2px;
      text-align: center;
      background-color: #f2f2f2;
      border-right: 1px solid #ddd;
      border-bottom: 1px solid #ddd;
      flex-shrink: 0;
    }
  }

  .table-body {
    .body-cell {
      text-align: center;
      background: #fff;
    }
  }

  .full-label-select {
    :deep(.el-input__inner) {
      overflow: visible;
      white-space: normal;
      word-break: break-all;
      text-overflow: clip;
    }
  }
  .add-btns {
    display: flex;
    align-items: center;
    font-size: 20px;

    .el-icon {
      margin-left: 5px;
      cursor: pointer;
    }
  }
}

.nowrap-text {
  white-space: nowrap;
}
.material-info {
  margin-top: 10px;
}
</style>
