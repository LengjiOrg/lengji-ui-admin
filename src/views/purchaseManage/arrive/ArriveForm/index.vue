<template>
  <Dialog
    width="72%"
    v-model="dialogVisible"
    :title="mode === 'recall' ? '撤销采购到货单' : mode === 'detail' ? '采购到货单详情' : '处理采购到货单'">
    <section-title>基础信息</section-title>
    <el-form :model="bindForm" inline label-width="150px" :rules="rules" ref="formRef">
      <el-row>
        <el-col :span="6">
          <el-form-item label="计划到货日期:">
            <span>{{ detailInfo.arrivalDate }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="实际到货日期:" prop="deliveryDate">
            <el-date-picker
              class="!w-190px custom-bg"
              :disabled="mode === 'detail' || mode === 'recall'"
              v-model="bindForm.deliveryDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="到货单号:">
            <span>{{ detailInfo.deliveryNo }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="采购订单号:">
            <span>{{ detailInfo.purchaseOrderNo }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="6">
          <el-form-item label="供应商名称:">
            <span>{{ detailInfo.supplierName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="供应商编码:">
            <span>{{ detailInfo.supplierCode }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="物料编码:">
            <span>{{ detailInfo.materialCode }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="物料名称:">
            <span>{{ detailInfo.materialName }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="6">
          <el-form-item label="鲜/冻品:">{{ detailInfo.freshTypeName }}</el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="类别">{{ detailInfo.originTypeName }}</el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="生产商名称:">{{ detailInfo.manufacturerName }}</el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="生产商编码:">{{ detailInfo.manufacturerCode }}</el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="6">
          <el-form-item label="品牌:">
            <el-select :disabled="mode === 'detail' || mode === 'recall'" class="!w-170px custom-bg" filterable v-model="bindForm.brand" :placeholder="`请选择`">
              <el-option
                v-for="option in brandList"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="型号:">
            <el-select
              prop="model"
              :disabled="mode === 'detail' || mode === 'recall'"
              class="!w-190px custom-bg" filterable v-model="bindForm.model" :placeholder="`请选择`">
              <el-option
                v-for="option in modelList"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="规格:">
            <el-select
              prop="spec"
              :disabled="mode === 'detail' || mode === 'recall'" class="!w-190px custom-bg" filterable v-model="bindForm.spec" :placeholder="`请选择`">
              <el-option
                v-for="option in specList"
                :key="option.value"
                :label="option.label"
                :value="String(option.value)"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="6">
          <el-form-item label="产地:">
            <el-select
              prop="origin"
              :disabled="mode === 'detail' || mode === 'recall'"
              class="!w-190px custom-bg"
              filterable
              v-model="bindForm.origin"
              :placeholder="`请选择`"
            >
              <el-option
                v-for="option in originList"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="6">
          <el-form-item :label="`采购计划数量(${detailInfo.unitName || '-'}):`">
            <span>{{ detailInfo.orderQuantity }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item :label="`采购计划件数(${detailInfo.piecesUnitName || '-'}):`">
            <span>{{ detailInfo.orderPiecesQty }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="单据状态:">
            <el-tag :type="detailInfo.state === '7' ? 'success' : 'danger'">{{ detailInfo.stateName }}</el-tag>
            <!-- <span>{{ detailInfo.stateName }}</span> -->
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="入库完结:">
            <el-tag :type="detailInfo.storeStatus === '5' ? 'success' : 'danger'">{{ detailInfo.storeStatusName }}</el-tag>
            <!-- <span class="red">{{ detailInfo.storeStatusName }}</span> -->
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="6">
          <el-form-item :label="`本次到货数量(${detailInfo.unitName || '-'}):`" prop="plannedQty">
            <el-input class="!w-170px custom-bg" :disabled="mode === 'detail' || mode === 'recall' || mode === 'recall'" v-model="bindForm.plannedQty" placeholder="请输入到货数量" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item :label="`本次到货件数(${detailInfo.piecesUnitName || '-'}):`" prop="plannedPiecesQty">
            <el-input class="!w-190px custom-bg" :disabled="mode === 'detail' || mode === 'recall'" v-model="bindForm.plannedPiecesQty" placeholder="请输入到货件数" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="入库仓库:" prop="warehouseNo">
            <el-select
              :disabled="mode === 'detail' || mode === 'recall'"
              class="!w-190px custom-bg"
              filterable
              v-model="bindForm.warehouseNo"
              :placeholder="`请选择`"
            >
              <el-option
                v-for="option in warehouseList"
                :key="option.warehouseNo"
                :label="option.name"
                :value="option.warehouseNo"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="备注:">
            <el-input class="!w-190px custom-bg" :disabled="mode === 'detail' || mode === 'recall'" v-model="bindForm.memo" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="6">
          <el-form-item :label="`入库数量(${detailInfo.unitName || '-'}):`">
            <span>{{ detailInfo.actualQty }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item :label="`入库件数(${detailInfo.piecesUnitName || '-'}):`">
            <span>{{ detailInfo.actualPiecesQty }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="物料批次号:">
            <span>{{ detailInfo.batchNum }}</span>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template v-if="mode === 'detail'">
      <section-title>称重明细</section-title>
      <div>
        <el-table :data="tableData" border style="width: 100%">
          <el-table-column type="index" width="80">
            <template #default="scope">
              {{ scope.row.index }}
            </template>
          </el-table-column>
          <el-table-column prop="netWeight" :label="`数量(${detailInfo.unitName || '-'})`" width="120" />
          <el-table-column prop="piecesQty" :label="`件数(${detailInfo.piecesUnitName || '-'})`" width="120" />
          <el-table-column prop="tareTrolley" label="皮重(Kg)" width="120" />
          <el-table-column prop="tarePackage" label="包装皮重(Kg)" width="120" />
          <el-table-column prop="scaleTime" label="称重时间" width="250" />
          <el-table-column prop="operatorId" label="操作员" width="180" />
          <el-table-column prop="scaleCode" label="秤编号" />
        </el-table>
      </div>
    </template>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ mode === 'detail' ? '返回' : '取消'}}</el-button>
        <!-- <el-button type="primary" @click="confirmSelection">确定</el-button> -->
      </span>
    </template>
    <div class="process-container" v-if="props.processInstanceId" loading="processInstanceLoading">
      <div class="title">
        <section-title>流程状态</section-title>
      </div>
      <ProcessInstanceTimeline :activity-nodes="activityNodes" />
      <div v-if="mode === 'auth' || mode === 'recall'" class="b-t-solid border-t-1px border-[var(--el-border-color)]">
        <!-- 操作栏按钮 -->
        <ProcessInstanceOperationButton
          ref="operationButtonRef"
          :process-instance="processInstance"
          :process-definition="processDefinition"
          :userOptions="userOptions"
          :normal-form-api="fApi"
          :writable-fields="writableFields"
          :bindForm="bindForm"
          :confirm-pop="'请确认到货数据是否填写正确，如无问题，请提交处理结果'"
          :validate-main-form="validateMainForm"
          @success="refresh"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as UserApi from '@/api/system/user'
import { useProcessInstance } from '@/hooks/useProcessInstance'
import {
  getWarehouse
} from '@/api/purchase'
import { getDeliveryDetails, getWeightDetails } from '@/api/purchase/arrive'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'

const { loadAllBaseData } = useLoadBaseData()

defineOptions({
  name: 'ArriveForm'
})
const props = defineProps({
  detailId: {
    type: String
  },
  deliveryNo: { type: String },
  orderType: { type: Array },
  settlementType: { type: Array },
  supplier: { type: Array },
  detailType: {
    type: String
  },
  processInstanceId: { type: String }
})
const dialogVisible = ref(false)
const formRef = ref()

const brandList = ref([])
const modelList = ref([])
const originList = ref([])
const specList = ref([])
const warehouseList = ref([])

const emit = defineEmits(['success'])
const refresh = () => {
  dialogVisible.value = false;
  emit('success')
}
const baseRules = {
  deliveryDate: [
    { required: true, message: '请选择实际到货日期', trigger: 'change' }
  ],
  plannedQty: [
    { required: true, message: '请输入本次到货数量', trigger: 'blur' },
    // { type: 'number', min: 0.1, message: '数量必须大于0', trigger: 'blur' }
  ],
  plannedPiecesQty: [
    { required: true, message: '请输入本次到货件数', trigger: 'blur' },
    // { type: 'number', min: 1, message: '件数必须大于0', trigger: 'blur' }
  ],
  warehouseNo: [
    { required: true, message: '请选择入库仓库', trigger: 'change' }
  ]
}
const rules = computed(() => {
  if (mode.value === 'detail' || mode.value === 'recall') {
    return {}
  }
  return reactive(baseRules)
})
const validateMainForm = async () => {
  if (mode.value === 'detail' || mode.value === 'recall') {
    return true
  }
  let valid = true
  await formRef.value.validate(validRes => {
    valid = validRes    
    if (!valid) {
      ElMessage.error('请填写完整信息后提交')
    }
  })
  return valid
}
const loadData = async () => {
  return await loadAllBaseData()
}
// 获取仓库列表
const getOrderList = async () => {
  try {
    const res = await getWarehouse({
      pageNo: 1,
      pageSize: 100,
    })
    warehouseList.value = res.list
  } catch (error) {
    console.error('获取仓库列表失败:', error)
  }
}
const bindForm = reactive({
  deliveryDate: '',
  plannedQty: '',
  plannedPiecesQty: '',
  warehouseNo: ''
})
const tableData = ref([])

// 获取称重明细
const getWeightList = () => {
  try {
    getWeightDetails({
      pageNo: 1,
      pageSize: 100,
      sourceNo: props.deliveryNo,
    }).then((res) => {
      if (res.list?.length > 0) {
        // 给列表增加索引index值
        res.list.forEach((item, index) => {
          item.index = index + 1;
        });
        // 计算每列的总重量
        const totalNetWeight = res.list.reduce((acc, cur) => {
          return parseFloat(acc) + parseFloat(cur.netWeight)
        }, 0)
        const totalPiecesQty = res.list.reduce((acc, cur) => {
          return parseFloat(acc) + parseFloat(cur.piecesQty)
        }, 0)
        const totalTareTrolley = res.list.reduce((acc, cur) => {
          return parseFloat(acc) + parseFloat(cur.tareTrolley)
        }, 0)
        const totalTarePackage = res.list.reduce((acc, cur) => {
          return parseFloat(acc) + parseFloat(cur.tarePackage)
        }, 0)
        res.list.push({
          index: '合计',
          netWeight: totalNetWeight.toFixed(2),
          piecesQty: totalPiecesQty,
          tareTrolley: totalTareTrolley.toFixed(2),
          tarePackage: totalTarePackage.toFixed(2)
        })
      }
      tableData.value = res.list;
    })
  } catch {}
}
const detailInfo = ref({})
// 获取详情
const getDetail = () => {
  try {
    getDeliveryDetails({
      id: props.detailId
    }).then((res) => {
      console.log('详情res', res)
      detailInfo.value = res
      Object.assign(bindForm, {
        brand: res.brand,
        model: res.model,
        spec: res.spec,
        origin: res.origin,
        plannedQty: res.plannedQty ?? res.orderQuantity,
        plannedPiecesQty: res.plannedPiecesQty ?? res.orderPiecesQty,
        warehouseNo: res.warehouseNo,
        memo: res.memo,
        deliveryDate: res.deliveryDate ?? res.arrivalDate,
      })
      console.log('bindForm', bindForm)
    })
  } catch (error) {
    ElMessage.error(error.message)
  }
}
const mode = ref('')
const open = async (type) => {
  mode.value = type
  dialogVisible.value = true

  const datas = await loadData()
  await getOrderList()
  console.log('datas', datas)

  brandList.value = datas.brand
  modelList.value = datas.model
  originList.value = datas.origin
  specList.value = datas.spec
  console.log('详情id', props.detailId)
  nextTick(() => {
    if (props.processInstanceId) {
      console.log('获取111')

      getApprovalDetail(props.processInstanceId)
      // 获得用户列表
      initUserOptions()
    }
    if (type === 'detail') {
      getWeightList();
    }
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
  inboundCompletionStatus: ''
})

const submitForm = () => {
  console.log('Form data:', formData.value)
}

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
    inboundCompletionStatus: ''
  }
}
</script>

<style scoped>
.form-container {
  padding: 20px;
}
.red {
  color: var(--el-color-danger);
}
.process-container {
  margin-top: 30px;
}
.custom-bg :deep(.el-input__wrapper), .custom-bg :deep(.el-select__wrapper), :deep(.el-date-editor .el-input__wrapper) {
    background-color: #fffee9 !important;
  
}
:deep(.is-disabled .el-input__wrapper), :deep(.is-disabled.el-select__wrapper) {
  background-color: unset !important;
}
</style>
