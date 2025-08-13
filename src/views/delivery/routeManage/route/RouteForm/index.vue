<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="配送类别：" prop="type">
        <el-select
          v-model="formData.type"
          placeholder="请选择"
          filterable
          :disabled="formType === 'detail'"
        >
          <el-option
            v-for="item in props.sendTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="分拣线路：" prop="branchLine">
        <el-select
          v-model="formData.branchLine"
          placeholder="请选择"
          filterable
          :disabled="formType === 'detail'"
        >
          <el-option
            v-for="item in props.typeList"
            :key="item.value"
            :label="item.value"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="门店编码：" prop="storeCode">
        <el-select
          v-model="formData.storeCode"
          placeholder="请选择"
          :filter-method="filterMaterialOption"
          filterable
          :disabled="formType === 'detail'"
          @change="changeStore"
        >
          <el-option
            v-for="material in filteredLocalOptions(storeList)"
            :key="material.storeCode"
            :label="material.storeCode"
            :value="material.storeCode"
          >
          <span>{{ material.storeName }}</span>
          <span>({{ material.storeCode }})</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="门店名称：" prop="storeName">
        <el-input disabled v-model="formData.storeName" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="配送序号：" prop="deliveryNo">
        <el-input :disabled="formType === 'detail'" v-model="formData.deliveryNo" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="发车序号：" prop="departSort">
        <el-input :disabled="formType === 'detail'" v-model="formData.departSort" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="物流车信息：" prop="logisticsVehicleInfo">
        <div class="car-info-container">
          <span
            :class="['car-info', { 'no-hover': formType === 'detail' }]"
            @click="handleCarClick"
          >{{ formData.logisticsVehicleInfo || `${formType === "detail" ? '-' : "请选择"}` }}</span>
          <!-- <Icon icon="ep:close" /> -->
          <span
            v-if="formData.logisticsVehicleInfo && formType !== 'detail'"
            class="clear-icon"
            @click.stop="clearCarInfo"
          >×</span>
        </div>
        <!-- <span class="car-info" @click="handleCarClick">{{ formData.logisticsVehicleInfo || `${formType === "detail" ? '-' : "请选择"}` }}</span> -->
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
  <ChooseCar :chooseCarItem="chooseCarItem" ref="chooseCarRef" @select-stroe="handleSelectCar" />
</template>
<script setup lang="ts">
import { DeliveryLineApi } from '@/api/delivery'
import { queryDictData } from '@/api/purchase'
import {
  queryStoreList,
} from '@/api/base/shop'
import ChooseCar from '../../routePlan/ChooseCar/index.vue'

/** 物流车信息 表单 */
defineOptions({ name: 'RouteForm' })

const props = defineProps({
  typeList: {
    type: Array,
    default: () => []
  },
  sendTypes: {
    type: Array,
    default: () => []
  }
})

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  type: undefined,
  branchLine: '',
  storeCode: undefined,
  deliveryNo: undefined,
  departSort: undefined,
  storeName: undefined,
  logisticsVehicleInfo: '',
})
const chooseCarItem = ref()
const chooseCarRef = ref()
const handleCarClick = () => {
  if (formType.value === 'detail') return
  chooseCarItem.value = formData.value.logisticsVehicleInfo
  if (chooseCarRef.value) {
    chooseCarRef.value.openDialog()
  }
}
const handleSelectCar = (item) => {
  console.log('物流车item',item);
  formData.value.logisticsVehicleInfo = `${item.driver}/${item.plateNumber}`
}
const clearCarInfo = () => {
  chooseCarItem.value = ''
  formData.value.logisticsVehicleInfo = ''
}
const localFilterText = ref()
// 自定义过滤方法，支持按 name 和 code 搜索
const filterMaterialOption = (val, options) => {
  localFilterText.value = val;
}
const filteredLocalOptions = (localOptions) => {
  if (!localFilterText.value) return localOptions
  const res = localOptions.filter(item => 
    item.storeName.includes(localFilterText.value) ||
    item.storeCode.toString().includes(localFilterText.value))
  return res
}
const findMaterialName = (materialCode) => {
  const material = storeList.value.find((item) => item.storeCode === materialCode)
  return material ? material.storeName : ''
}

const changeStore = (val) => { 
  console.log('changeStore', val);
  const storeName = findMaterialName(val)
  formData.value.storeName = storeName
}

const formRules = reactive({
  type: [{ required: true, message: '配送类别不能为空', trigger: 'blur' }],
  branchLine: [{ required: true, message: '分拣线路不能为空', trigger: 'blur' }],
  storeCode: [{
    required: true, message: '门店编码不能为空', trigger: 'blur',
  }],
  deliveryNo: [{ required: true, message: '配送序号不能为空', trigger: 'blur' }],
})

const storeList = ref([])
// 获取门店列表
const getStoreList = async () => {
  try {
    const res = await queryStoreList({})
    storeList.value = res
  } catch (error) {
    console.error('获取列表失败:', error)
  }
}
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  getStoreList()
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const data = await DeliveryLineApi.getLineDetail({id})
      formData.value = {
        id: data.id,
        type: data.type ? String(data.type) : '',
        branchLine: data.branchLine ? String(data.branchLine) : '',
        departSort: data.departSort,
        storeCode: data.storeCode,
        storeName: data.storeName,
        logisticsVehicleInfo: data.logisticsVehicleInfo,
        deliveryNo: data.deliveryNo,
      }
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const {storeName, ...data} = formData.value
    if (formType.value === 'create') {
      await DeliveryLineApi.createLine(data)
      message.success(t('common.createSuccess'))
    } else {
      await DeliveryLineApi.updateLine(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    storeName: undefined,
    type: undefined,
    branchLine: '',
    storeCode: undefined,
    deliveryNo: undefined,
    departSort: undefined,
    logisticsVehicleInfo: '',
  }
  formRef.value?.resetFields()
}
</script>
<style scoped lang="scss">
.car-info {
  cursor: pointer;
  &:hover {
    color: #409eff;
  }
}
.car-info-container {
  display: flex;
  align-items: center;
  position: relative;

  .car-info {
    flex: 1;
    cursor: pointer;
    &:hover {
      color: #409eff;
    }
  }

  .clear-icon {
    margin-left: 8px;
    cursor: pointer;
    font-size: 16px;
    color: #999;
    &:hover {
      color: #409eff;
    }
  }
}
.no-hover:hover {
  color: inherit !important;
  cursor: default !important;
}
</style>