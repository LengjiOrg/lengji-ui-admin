<template>
  <el-dialog :title="dialogTitle" v-model="dialogVisible" width="60%">
    <el-form :rules="rules" ref="formRef" :model="formData" label-width="200px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="门店编码：" prop="storeCode">
            <el-input v-model="formData.storeCode" :disabled="isDetailMode || editMode" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="门店名称：" prop="storeName">
            <el-input
              :disabled="isDetailMode"
              v-model="formData.storeName"
              maxlength="100"
              show-word-limit
              placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开业时间：" prop="openTime">
            <el-date-picker
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              :disabled="isDetailMode"
              v-model="formData.openTime"
              type="date"
              placeholder="请选择"
              class="!w-345px custom-bg"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="启用时间：" prop="beginTime">
            <el-date-picker
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              :disabled="isDetailMode"
              v-model="formData.beginTime"
              type="date"
              placeholder="请选择"
              class="!w-345px custom-bg"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否关店：" prop="closeStore">
            <el-radio-group :disabled="isDetailMode" v-model="formData.closeStore">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="不计算占比：" prop="calculateProportion">
            <el-radio-group :disabled="isDetailMode" v-model="formData.calculateProportion">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="模板门店编码：" prop="storeTempCode">
            <el-select
              clearable
              @change="(val) => changeStore(val, 'storeTempName')"
              :filter-method="filterMaterialOption"
              filterable
              :disabled="isDetailMode"
              v-model="formData.storeTempCode"
              placeholder="请选择">
              <el-option
                v-for="item in filteredLocalOptions(storeCodeList)"
                :key="item.storeCode"
                :label="item.storeCode"
                :value="item.storeCode"
              >
                <span>{{ item?.storeName }}</span>
                <span>({{ item?.storeCode }})</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="模板门店名称：" prop="storeTempName">
            <el-input disabled v-model="formData.storeTempName" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="区域：" prop="region">
            <el-input
              :disabled="isDetailMode"
              v-model="formData.region"
              maxlength="100"
              show-word-limit
              placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="详细地址：" prop="address">
            <el-input
              :disabled="isDetailMode"
              v-model="formData.address"
              maxlength="100"
              show-word-limit
              placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="业务人员：" prop="businessPerson">
            <el-select
              clearable
              @change="changePerson"
              filterable
              :disabled="isDetailMode"
              v-model="formData.businessPerson"
              placeholder="请选择">
              <el-option
                v-for="item in personList"
                :key="item.id"
                :label="item.nickname"
                :value="item.id"
              />
            </el-select>
            <!-- <el-select :disabled="isDetailMode" v-model="formData.businessPerson" placeholder="请选择">
              <el-option label="选项1" value="1" />
              <el-option label="选项2" value="2" />
            </el-select> -->
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="业务人员账号：" prop="businessPersonAccount">
            <el-input disabled v-model="formData.businessPersonAccount" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="分区：" prop="storePartition">
            <el-input
              :disabled="isDetailMode"
              v-model="formData.storePartition"
              maxlength="100"
              show-word-limit
              placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="管理区域：" prop="regionManage">
            <el-input
              :disabled="isDetailMode"
              v-model="formData.regionManage"
              maxlength="100"
              show-word-limit
              placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- ... existing code ... -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="带货门店编码：" prop="retailStoreCode">
            <!-- <el-select :disabled="isDetailMode" v-model="formData.retailStoreCode" placeholder="请选择">
              <el-option label="选项1" value="1" />
              <el-option label="选项2" value="2" />
            </el-select> -->
            <el-select
              clearable
              @change="(val) => changeStore(val, 'retailStoreName')"
              :filter-method="filterMaterialOption"
              filterable
              :disabled="isDetailMode"
              v-model="formData.retailStoreCode"
              placeholder="请选择">
              <el-option
                v-for="item in filteredLocalOptions(storeCodeList)"
                :key="item.storeCode"
                :label="item.storeCode"
                :value="item.storeCode"
              >
                <span>{{ item?.storeName }}</span>
                <span>({{ item?.storeCode }})</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="带货门店名称：" prop="retailStoreName">
            <el-input
              disabled
              v-model="formData.retailStoreName"
              placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="归属门店编码：" prop="belongStoreCode">
            <el-select
              clearable
              @change="(val) => changeStore(val, 'belongStoreName')"
              :filter-method="filterMaterialOption"
              filterable
              :disabled="isDetailMode"
              v-model="formData.belongStoreCode"
              placeholder="请选择">
              <el-option
                v-for="item in filteredLocalOptions(storeCodeList)"
                :key="item.storeCode"
                :label="item.storeCode"
                :value="item.storeCode"
              >
                <span>{{ item?.storeName }}</span>
                <span>({{ item?.storeCode }})</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="归属门店名称：" prop="belongStoreName">
            <el-input disabled v-model="formData.belongStoreName" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- ... existing code ... -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="打印早配标签：" prop="earlyLabel">
            <el-radio-group :disabled="isDetailMode" v-model="formData.earlyLabel">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="打印午配标签：" prop="noonLabel">
            <el-radio-group :disabled="isDetailMode" v-model="formData.noonLabel">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="店长企微账号：" prop="wechatAccount">
            <el-input
              :disabled="isDetailMode"
              v-model="formData.wechatAccount"
              maxlength="100"
              show-word-limit
              placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- ... existing code ... -->
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">{{isDetailMode ? '返回' : '取消'}}</el-button>
        <el-button v-show="!isDetailMode" type="primary" @click="handleSubmit">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  queryStoreCode,
  getStore,
  createStore,
  updateStore,
  getUser
} from '@/api/base/shop'

const dialogVisible = ref(false)
const dialogTitle = ref('新建门店')

// 判断当前是否为详情查看模式
const isDetailMode = ref(false);
const initData = {
  storeCode: '',          // 门店编码
  storeName: '',          // 门店名称
  openTime: '',           // 开业时间
  beginTime: '',          // 启用时间
  closeStore: '',      // 是否关店
  calculateProportion: '',  // 不计算占比
  storeTempCode: '',      // 模板门店编码
  storeTempName: '',      // 模板门店名称
  region: '',             // 区域
  address: '',            // 详细地址
  businessPerson: '',     // 业务人员
  businessPersonAccount: '',  // 业务人员账号
  storePartition: '',     // 分区
  regionManage: '',       // 管理区域
  retailStoreCode: '',    // 带货门店编码
  retailStoreName: '',    // 带货门店名称
  belongStoreCode: '',    // 归属门店编码
  belongStoreName: '',    // 归属门店名称
  earlyLabel: '',      // 打印早配标签
  noonLabel: '',      // 打印午配标签
  wechatAccount: ''       // 店长企微账号
}
const formData = reactive({...initData})

// 定义表单校验规则
const rules = reactive({
  storeCode: [
    { required: true, message: '请输入门店编码', trigger: 'change' }
  ],
  storeName: [
    { required: true, message: '请输入门店名称', trigger: 'change' }
  ],
  closeStore: [
    { required: true, message: '请选择', trigger: 'blur' },
  ],
  calculateProportion: [
    { required: true, message: '请选择', trigger: 'blur' },
  ],
  region: [
    { required: true, message: '请选择', trigger: 'blur' },
  ],
  earlyLabel: [
    { required: true, message: '请选择', trigger: 'blur' },
  ],
  noonLabel: [
    { required: true, message: '请选择', trigger: 'blur' },
  ],
})

const storeCodeList = ref([])
// 获取模板门店编码
const getStoreTempCode = async () => {
  try {
    const response = await queryStoreCode()
    storeCodeList.value = response || []
  } catch (error) {
    ElMessage.error('获取模板门店编码失败')
    return []
  }
}
const changePerson = (val) => {
  // 根据业务人员找出对应的账号
  const selectedPerson = personList.value.find(item => item.id === val)
  formData.businessPersonAccount = selectedPerson ? selectedPerson.username : ''
}
// 通过物料编码找出对应的item
const findItemByCode = (code, options) => {
  return options.find(item => item.storeCode === code)
}
const changeStore = async (item, name) => { 
  console.log('changeStore', item, name);
  
  // 根据编码找出对应的名字方法
  const selectedItem = findItemByCode(item, storeCodeList.value)
  formData[name] = selectedItem ? selectedItem.storeName : ''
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
// 获取人员列表
const getUserList = async () => {
  const res = await getUser({})
  if (res) {
    personList.value = res
  }
}
const formRef = ref()
const detailId = ref('')
const editMode = ref(false)
const open = (type: string, id?: any) => {
  detailId.value = id || ''
  isDetailMode.value = type === 'detail'
  editMode.value = type === 'edit'
  dialogVisible.value = true
  dialogTitle.value = type === 'edit' ? '编辑门店' : type === 'detail' ? '门店详情' :  '新建门店'
  getStoreTempCode()
  getUserList()
  if (type === 'detail' || type === 'edit') {
    getStore({id}).then((res) => {
      if (res) {
        // Object.assign(formData, res)
        Object.keys(formData).forEach(key => {
          if (res.hasOwnProperty(key)) {
            formData[key] = res[key]
          }
        })
        // 处理商品编码和名称
        // formData.productCode = res.productCode
        // changeMaterial(res.productCode)
      }
    }).catch(() => {
      ElMessage.error('获取商品参数失败')
    })
  } else {
    // 重置表单数据
    Object.assign(formData, initData)    
  }
}
const personList = ref([])

const handleCancel = () => {
  dialogVisible.value = false
  // 清空表单数据
  Object.assign(formData, initData)
}
const emit = defineEmits(['success', 'refresh-list'])
const refresh = () => {
  dialogVisible.value = false
  emit('success')
}
const handleSubmit = () => {
  console.log('提交表单数据:', formData, detailId.value);
  
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {

      try {
        const url = detailId.value ? updateStore : createStore
        const {storeTempName, businessPerson, businessPersonAccount, retailStoreName, belongStoreName, ...restData} = formData
        const newFormData = { ...restData }
        newFormData.businessPersonId = formData.businessPerson
        // const selectedPerson = personList.value.find(item => item.id === formData.businessPerson)
        // newFormData.businessPerson = selectedPerson ? selectedPerson.nickname : ''
        // 如果是编辑模式，添加ID
        if (detailId.value) {
          newFormData.id = detailId.value
        }
        console.log('newFormData',newFormData);
        
        const response = await url(newFormData)
        if (response) {
          ElMessage.success(detailId.value ? '修改成功' : `创建成功`)
          dialogVisible.value = false
          refresh()
        }
      } catch (error) {
        ElMessage.error('提交失败')
      }
    } else {
      ElMessage.error('请检查表单信息')
    }
  })
}

defineExpose({ open })
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}
</style>