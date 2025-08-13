<template>
  <Dialog
    width="50%"
    v-model="dialogVisible"
    :title="mode === 'detail' ? '物料详情' : mode === 'add' ? '新建物料' : '编辑物料'"
  >
    <el-form :model="formData" inline label-width="130px" :rules="rules" ref="formRef">
      <el-row>
        <el-col :span="12">
          <el-form-item label="物料分类" prop="classification">
            <el-tree-select
              :disabled="mode === 'detail'"
              v-model="formData.classification"
              :data="props.treeList"
              filterable
              node-key="code"
              check-strictly
              :props="defaultProps"
              :render-after-expand="false"
              @change="handleClassification"
              class="!w-220px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料编码" prop="code">
            <el-input
              :disabled="mode === 'detail' || mode === 'edit'"
              v-model="formData.code"
              :placeholder="mode === 'detail' ? '' : `请输入`"
              class="!w-220px"
            >
              <template v-if="mode === 'add'" #prepend>{{ preCode }}</template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="物料名称" prop="name">
            <el-input
              :disabled="mode === 'detail'"
              class="!w-220px custom-bg"
              v-model="formData.name"
              :placeholder="mode === 'detail' ? '' : `请输入`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料简称">
            <el-input
              max="10"
              show-word-limit
              class="!w-220px custom-bg"
              maxlength="10"
              :disabled="mode === 'detail'"
              v-model="formData.alias"
              :placeholder="`请输入`"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="数量单位：" prop="unitName">
            <el-select
              clearable
              :disabled="mode === 'detail'"
              class="!w-220px custom-bg"
              filterable
              v-model="formData.unitName"
              :placeholder="mode === 'detail' ? '' : `请选择`"
            >
              <el-option
                v-for="option in unitNameList"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="件数单位：" prop="piecesUnitName">
            <el-select
              clearable
              :disabled="mode === 'detail'"
              class="!w-220px custom-bg"
              filterable
              v-model="formData.piecesUnitName"
              :placeholder="mode === 'detail' ? '' : `请选择`"
            >
              <el-option
                v-for="option in piecesQtyList"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="启用批次管理：" prop="batchEnable">
            <el-radio-group
              :disabled="mode === 'detail'"
              v-model="formData.batchEnable"
              class="ml-4"
            >
              <el-radio label="1" size="large">是</el-radio>
              <el-radio label="0" size="large">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否必须称重：" prop="scaleRequired">
            <el-radio-group
              :disabled="mode === 'detail'"
              v-model="formData.scaleRequired"
              class="ml-4"
            >
              <el-radio label="1" size="large">是</el-radio>
              <el-radio label="0" size="large">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="所属采购类型：">
            <el-select
              clearable
              :disabled="mode === 'detail'"
              class="!w-220px custom-bg"
              filterable
              v-model="formData.procurementType"
              :placeholder="mode === 'detail' ? '' : `请选择`"
            >
              <el-option
                v-for="option in props.orderType"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="排序：" prop="sort">
            <!-- <el-input
              type="number"
              :disabled="mode === 'detail'"
              v-model="formData.sort"
              :placeholder="mode === 'detail' ? '' : `请输入`"
            /> -->
            <el-input-number
              v-model="formData.sort"
              :placeholder="mode === 'detail' ? '' : `请输入`"
              :disabled="mode === 'detail'"
              :min="0"
              :max="999"
              style="width: 100%"
              class="!w-220px custom-bg"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12" v-if="formData.procurementType === '1'">
          <el-form-item label="鲜/冻品：" prop="freshType">
            <el-select
              :disabled="mode === 'detail'"
              class="!w-220px custom-bg"
              filterable
              v-model="formData.freshType"
              :placeholder="mode === 'detail' ? '' : `请选择`"
            >
              <el-option
                v-for="option in props.frozenList"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="formData.procurementType === '2'">
          <el-form-item label="类别：" prop="originType">
            <el-select
              :disabled="mode === 'detail'"
              class="!w-220px custom-bg"
              filterable
              v-model="formData.originType"
              :placeholder="mode === 'detail' ? '' : `请选择`"
            >
              <el-option
                v-for="option in props.typeList"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="formData.procurementType === '1'">
          <el-form-item label="是否猪产品类：" prop="pigProduct">
            <el-radio-group
              :disabled="mode === 'detail'"
              v-model="formData.pigProduct"
              class="ml-4"
            >
              <el-radio label="1" size="large">是</el-radio>
              <el-radio label="0" size="large">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="备注：">
            <el-input
              :disabled="mode === 'detail'"
              v-model="formData.description"
              :placeholder="mode === 'detail' ? '' : `请输入`"
              class="!w-220px custom-bg"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button v-show="mode !== 'detail'" type="primary" @click="submit">保存</el-button>
        <el-button @click="dialogVisible = false">{{
          mode === 'detail' ? '返回' : '取消'
        }}</el-button>
      </span>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import * as UserApi from '@/api/system/user'
import { useProcessInstance } from '@/hooks/useProcessInstance'
import { getWarehouse, queryDictData } from '@/api/purchase'
import { sortByField } from '@/utils/common'
import { createMaterial, updateMaterial, classificationDetail } from '@/api/base/material'
import { getDeliveryDetails, getWeightDetails } from '@/api/purchase/arrive'
import { useLoadBaseData } from '@/views/purchaseManage/order/useLoadBaseData'
import {
  getPieceUnitList, getUnitNameList,
} from '@/api/baseInfo/materialProperties'

const { loadAllBaseData } = useLoadBaseData()

defineOptions({
  name: 'MaterielForm'
})
const props = defineProps({
  detailId: {
    type: String
  },
  orderType: { type: Array },
  treeList: { type: Array },
  typeList: { type: Array },
  frozenList: { type: Array }
})
const dialogVisible = ref(false)
// 选择的编码前缀
const preCode = ref('')
const defaultProps = {
  children: 'children',
  label: 'name'
}
const initialAddForm = {
  code: '',
  name: '',
  alias: '',
  classification: '',
  batchEnable: '1',
  scaleRequired: '1',
  pigProduct: '',
  description: '',
  originType: '',
  freshType: '',
  procurementType: '',
  sort: '',
  piecesUnitName: '',
  unitName: ''
}
const formData = reactive({ ...initialAddForm })
const formRef = ref()

const brandList = ref([])
const modelList = ref([])
const originList = ref([])
const specList = ref([])
const warehouseList = ref([])
const batch = ref('1')
const emit = defineEmits(['success', 'refresh-list'])

const handleClassification = (val) => {
  console.log('handleClassification', val)
  preCode.value = val
}
const refresh = () => {
  dialogVisible.value = false
  emit('success')
}
const baseRules = {
  code: [{ required: true, message: '请输入物料编码', trigger: 'change' }],
  name: [
    { required: true, message: '请输入物料名称', trigger: 'blur' }
    // { type: 'number', min: 0.1, message: '数量必须大于0', trigger: 'blur' }
  ],
  batchEnable: [
    { required: true, message: '请选择', trigger: 'blur' }
    // { type: 'number', min: 1, message: '件数必须大于0', trigger: 'blur' }
  ],
  scaleRequired: [{ required: true, message: '请选择', trigger: 'change' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'change' }],
  classification: [{ required: true, message: '请选择', trigger: 'change' }],
  originType: [{ required: true, message: '请选择', trigger: 'change' }],
  freshType: [{ required: true, message: '请选择', trigger: 'change' }],
  pigProduct: [{ required: true, message: '请选择', trigger: 'change' }],
  unitName: [{ required: true, message: '请选择数量单位', trigger: 'change' }],
  piecesUnitName: [{ required: true, message: '请选择件数单位', trigger: 'change' }],
}
const rules = computed(() => {
  if (mode.value === 'detail' || mode.value === 'recall') {
    return {}
  }
  return reactive(baseRules)
})
const piecesQtyList = ref([]) // 件数单位列表
const unitNameList = ref([]) // 数量单位列表
// 获取件数单位
const getPieceUnitLists = async () => { 
  try {
    const res = await getPieceUnitList({
      pageNo: 1,
      pageSize: 100,
      pageFlag: false
    })
    const list = res.list.map((item) => {
      return {
        label: item.unitName,
        value: item.unitName,
      }
    })
    const listData = sortByField(list, 'sort')
    piecesQtyList.value = listData
  } catch (error) {
    console.error('获取件数单位列表失败:', error)
  }
}
const getUnitNameLists = async () => { 
  try {
    const res = await getUnitNameList({
      pageNo: 1,
      pageSize: 100,
      pageFlag: false
    })
    const list = res.list.map((item) => {
      return {
        label: item.unitName,
        value: item.unitName,
      }
    })
    const listData = sortByField(list, 'sort')
    unitNameList.value = listData
  } catch (error) {
    console.error('获取数量单位列表失败:', error)
  }
}
const loadData = async () => {
  return await loadAllBaseData()
}
// 获取仓库列表
const getOrderList = async () => {
  try {
    const res = await getWarehouse({
      pageNo: 1,
      pageSize: 100
    })
    warehouseList.value = res.list
  } catch (error) {
    console.error('获取仓库列表失败:', error)
  }
}
const detailInfo = ref({})
// 获取详情
const getDetail = () => {
  try {
    classificationDetail({
      id: props.detailId
    }).then((res) => {
      console.log('详情res', res)
      detailInfo.value = res
      Object.assign(formData, {
        classification: res.classification,
        code: res.code,
        name: res.name,
        alias: res.alias,
        description: res.description,
        procurementType: res.procurementType,
        sort: res.sort,
        batchEnable: res.batchEnable ? '1' : '0',
        scaleRequired: res.scaleRequired ? '1' : '0',
        freshType: res.freshType,
        originType: res.originType,
        pigProduct: res.pigProduct ? '1' : '0',
        sort: res.sort,
        description: res.description,
        piecesUnitName: res.piecesUnitName,
        unitName: res.unitName
      })
    })
  } catch (error) {
    ElMessage.error(error.message)
  }
}
const mode = ref('add')
const open = async (type) => {
  mode.value = type
  dialogVisible.value = true
  // 清空表单
  // formRef.value.resetFields()
  for (const key in initialAddForm) {
    formData[key] = initialAddForm[key]
  }
  preCode.value = ''
  getPieceUnitLists()
  getUnitNameLists()
  nextTick(() => {
    // getFrozenList();
    if (type === 'edit' || type === 'detail') getDetail()
  })
}
const submit = async () => {
  await formRef.value.validate(async (valid, fields) => {
    // valid &&
    if (valid) {
      try {
        // 如果是编辑状态，添加 id
        let url = mode.value === 'edit' ? updateMaterial : createMaterial // TODO
        if (mode.value === 'edit') {
          formData.id = props.detailId
        }
        formData.code = preCode.value + formData.code
        const batchEnable = formData.batchEnable === '1' ? true : false
        const pigProduct = formData.pigProduct === '1' ? true : false
        const scaleRequired = formData.scaleRequired === '1' ? true : false
        const res = await url({
          ...formData,
          batchEnable,
          pigProduct,
          scaleRequired
        })
        if (res) {
          ElMessage.success(`${mode.value === 'edit' ? '编辑' : '新增'}成功`)
          dialogVisible.value = false
          refresh()
        } else {
          ElMessage.error(`${mode.value === 'edit' ? '编辑' : '新增'}失败`)
        }
      } catch (error) {
        console.log('error', error)
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}
defineExpose({ open })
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
</style>
