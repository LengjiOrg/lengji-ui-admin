<template>
  <el-dialog :title="dialogTitle" v-model="dialogVisible" width="55%">
    <el-form :rules="rules" ref="formRef" :model="formData" label-width="200px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="商品编码：" prop="productCode">
            <el-select
              @change="changeMaterial"
              :filter-method="filterMaterialOption"
              filterable
              :disabled="isDetailMode || isEditMode"
              v-model="formData.productCode"
              placeholder="请选择">
              <el-option
                v-for="item in filteredLocalOptions(productList)"
                :key="item.value"
                :label="item.value"
                :value="item.value"
              >
                <span>{{ item?.name }}</span>
                <span>({{ item?.code }})</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商品名：" prop="productName">
            <el-input disabled v-model="formData.productName" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="类别：" prop="productType">
            <el-select :disabled="isDetailMode" v-model="formData.productType" placeholder="请选择">
              <el-option v-for="item in props.goodsTypeList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="上新日期：" prop="productShelfDate">
            <el-date-picker
              :disabled="isDetailMode"
              v-model="formData.productShelfDate"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              type="date"
              placeholder="请选择"
              class="!w-345px custom-bg"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="模板商品编码：" prop="productTempCode">
            <!-- <el-select :disabled="isDetailMode" v-model="formData.productTempCode" placeholder="请选择">
              <el-option label="选项1" value="1" />
              <el-option label="选项2" value="2" />
            </el-select> -->
            <el-select
              @change="changeGoods"
              :filter-method="filterMaterialOption"
              filterable
              :disabled="isDetailMode"
              v-model="formData.productTempCode"
              placeholder="请选择">
              <el-option
                v-for="item in filteredLocalOptions(productList)"
                :key="item.value"
                :label="item.value"
                :value="item.value"
              >
                <span>{{ item?.name }}</span>
                <span>({{ item?.code }})</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="模板商品名：" prop="productTempName">
            <el-input v-model="formData.productTempName" disabled placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="单价(元)：" prop="saleAmount">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.saleAmount" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否下架：" prop="offShelf">
            <el-radio-group :disabled="isDetailMode" v-model="formData.offShelf">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="不计算销售占比：" prop="saleProportion">
            <el-radio-group :disabled="isDetailMode" v-model="formData.saleProportion">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最小可销售量(kg)：" prop="saleLeastNum">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.saleLeastNum" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="门店最低分配金额(元)：" prop="storeLeastAmount">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.storeLeastAmount" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="早配份数取舍系数：" prop="earlyQuantity">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.earlyQuantity" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="最小配送金额(元)：" prop="deliveryLeastAmount">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.deliveryLeastAmount" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="成品单个金额(元)：" prop="oneProductAmount">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.oneProductAmount" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- ... existing code ... -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="最小配送个数：" prop="deliveryLeastNum">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.deliveryLeastNum" placeholder="请输入最小配送个数" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最小配送重量(kg)：" prop="deliveryLeastWeight">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.deliveryLeastWeight" placeholder="请输入最小配送重量" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="空盘单位销量(kg)：" prop="emptyDiskWeight">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.emptyDiskWeight" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="称重标识：" prop="weightSign">
            <el-radio-group :disabled="isDetailMode" v-model="formData.weightSign">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- ... existing code ... -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计划外早午配商品：" prop="planDeliveryProduct">
            <el-radio-group :disabled="isDetailMode" v-model="formData.planDeliveryProduct">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="早晨配：" prop="earlyDelivery">
            <el-radio-group :disabled="isDetailMode" v-model="formData.earlyDelivery">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="午配：" prop="noonDelivery">
            <el-radio-group :disabled="isDetailMode" v-model="formData.noonDelivery">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商品复核：" prop="productCheck">
            <el-radio-group :disabled="isDetailMode" v-model="formData.productCheck">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="月销售计划单品：" prop="moonSalePlan">
            <el-radio-group :disabled="isDetailMode" v-model="formData.moonSalePlan">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="订货申报：" prop="orderApply">
            <el-radio-group :disabled="isDetailMode" v-model="formData.orderApply">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- ... existing code ... -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="销售转化率：" prop="saleTransform">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.saleTransform" placeholder="请输入销售转化率" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="订货上限(kg)：" prop="orderLimit">
            <el-input :disabled="isDetailMode" type="number" v-model="formData.orderLimit" placeholder="请输入订货上限" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="空盘统计：" prop="emptyStatistics">
            <el-radio-group :disabled="isDetailMode" v-model="formData.emptyStatistics">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="按件配送：" prop="pieceDelivery">
            <el-radio-group :disabled="isDetailMode" v-model="formData.pieceDelivery">
              <el-radio :label="false">否</el-radio>
              <el-radio :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="秤排序：" prop="scaleSort">
            <el-input :disabled="isDetailMode" v-model="formData.scaleSort" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预测计算分租：" prop="predictedGroup">
            <el-input
              :disabled="isDetailMode"
              v-model="formData.predictedGroup"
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
  materialList,
  createProduct,
  getProduct,
  updateProduct
} from '@/api/base/goods'
import { ca } from 'element-plus/es/locale'

const props = defineProps({
  goodsTypeList: {
    type: Array,
  }
})
const initData = {
  productCode: '',
  productName: '',
  productType: '',
  productShelfDate: '',
  productTempCode: '',
  productTempName: '',
  saleAmount: '',
  offShelf: '',
  saleProportion: '',
  saleLeastNum: '',
  storeLeastAmount: '',
  earlyQuantity: '',
  deliveryLeastAmount: '',
  oneProductAmount: '',
  deliveryLeastNum: '',
  deliveryLeastWeight: '',
  emptyDiskWeight: '',
  weightSign: '',
  planDeliveryProduct: '',
  earlyDelivery: '',
  noonDelivery: '',
  productCheck: '',
  moonSalePlan: '',
  orderApply: '',
  saleTransform: '',
  orderLimit: '',
  emptyStatistics: '',
  pieceDelivery: '',
  scaleSort: '',
  predictedGroup: ''
}
const formData = reactive({...initData})

const dialogVisible = ref(false)
const dialogTitle = ref('新建商品参数')

// 监听成品单个金额和单价的变化
watch(
  () => [formData.oneProductAmount, formData.saleAmount, formData.deliveryLeastNum],
  ([newOneProductAmount, newSaleAmount, newDeliveryLeastNum]) => {
    // 如果用户手动修改了最小配送重量，则不再自动更新
    // if (isMinWeightManuallySet.value) return

    // 判断两个字段是否为有效数字
    const oneProduct = parseFloat(newOneProductAmount)
    const salePrice = parseFloat(newSaleAmount)
    const deliveryLeastNum = parseFloat(newDeliveryLeastNum)
    
    if (!isNaN(oneProduct) && !isNaN(salePrice) && !isNaN(deliveryLeastNum)) {
      const calculatedWeight = (oneProduct * deliveryLeastNum / salePrice) || 0      
      formData.deliveryLeastWeight = calculatedWeight
    }
  },
  { deep: true, immediate: true }
)
// 判断当前是否为详情查看模式
const isDetailMode = ref(false);
const isEditMode = ref(false);
const productList = ref([])
// 获取商品编码
const queryMList = async () => {
  try {
    const response = await materialList({})
    const supplierList = response.map((item) => {
      return {
        ...item,
        label: item.name,
        value: item.code,
      }
    })
    productList.value = supplierList || []
    console.log('productList.value', productList.value);
      } catch (error) {
    ElMessage.error('获取商品编码失败')
    return []
  }
}
// 通过物料编码找出对应的item
const findItemByCode = (code, options) => {
  return options.find(item => item.code === code)
}
const changeMaterial = async (item) => { 
  console.log('item', item);
  // 根据编码找出对应的名字方法
  const selectedItem = findItemByCode(item, productList.value)
  formData.productName = selectedItem ? selectedItem.name : ''
}
const changeGoods = async (item) => { 
  // 根据编码找出对应的名字方法
  const selectedItem = findItemByCode(item, productList.value)
  formData.productTempName = selectedItem ? selectedItem.name : ''
}
const localFilterText = ref()
// 自定义过滤方法，支持按 name 和 code 搜索
const filterMaterialOption = (val, options) => {
  localFilterText.value = val;
}
const filteredLocalOptions = (localOptions) => {
  if (!localFilterText.value) return localOptions
  const res = localOptions.filter(item => 
    item.name.includes(localFilterText.value) ||
    item.value.toString().includes(localFilterText.value))
  return res
}

// 定义表单校验规则
const rules = reactive({
  productCode: [
    { required: true, message: '请选择商品编码', trigger: 'change' }
  ],
  productName: [
    { required: true, message: '请输入商品名称', trigger: 'change' }
  ],
  saleAmount: [
    { required: true, message: '请输入单价', trigger: 'blur' },
    { pattern: /^\d+(\.\d+)?$/, message: '请输入有效的金额', trigger: 'blur' }
  ],
  // 添加新的必填规则
  productType: [
    { required: true, message: '请选择类别', trigger: 'change' }
  ],
  offShelf: [
    { required: true, message: '请选择是否下架', trigger: 'change' }
  ],
  saleProportion: [
    { required: true, message: '请输入不计算销售占比', trigger: 'blur' }
  ],
  storeLeastAmount: [
    { required: true, message: '请输入门店最低分配金额', trigger: 'blur' }
  ],
  earlyQuantity: [
    { required: true, message: '请输入早配份数取舍系数', trigger: 'blur' }
  ],
  deliveryLeastAmount: [
    { required: true, message: '请输入最小配送金额', trigger: 'blur' }
  ],
  oneProductAmount: [
    { required: true, message: '请输入成品单个金额', trigger: 'blur' }
  ],
  deliveryLeastNum: [
    { required: true, message: '请输入最小配送个数', trigger: 'blur' }
  ],
  deliveryLeastWeight: [
    { required: true, message: '请输入最小配送重量', trigger: 'blur' }
  ],
  weightSign: [
    { required: true, message: '请选择称重标识', trigger: 'change' }
  ],
  planDeliveryProduct: [
    { required: true, message: '请选择计划外早午配商品', trigger: 'change' }
  ],
  earlyDelivery: [
    { required: true, message: '请选择早晨配', trigger: 'change' }
  ],
  noonDelivery: [
    { required: true, message: '请选择午配', trigger: 'change' }
  ],
  productCheck: [
    { required: true, message: '请选择商品复核', trigger: 'change' }
  ],
  moonSalePlan: [
    { required: true, message: '请选择月销售计划单品', trigger: 'change' }
  ],
  orderApply: [
    { required: true, message: '请选择订货申报', trigger: 'change' }
  ],
  saleTransform: [
    { required: true, message: '请输入销售转化率', trigger: 'blur' }
  ],
  emptyStatistics: [
    { required: true, message: '请选择空盘统计', trigger: 'change' }
  ],
  pieceDelivery: [
    { required: true, message: '请选择按件配送', trigger: 'change' }
  ],
  scaleSort: [
    { required: true, message: '请输入秤排序', trigger: 'blur' }
  ]
  
})

const formRef = ref()
const detailId = ref('')
const open = (type: string, id?: any) => {
  detailId.value = id || ''
  isDetailMode.value = type === 'detail'
  isEditMode.value = type === 'edit'
  dialogVisible.value = true
  dialogTitle.value = type === 'edit' ? '编辑商品参数' : type === 'detail' ? '商品参数详情' :  '新建商品参数'
  queryMList()
  if (type === 'detail' || type === 'edit') {
    getProduct({id}).then((res) => {
      if (res) {
        // Object.assign(formData, res)
        Object.keys(formData).forEach(key => {
          if (res.hasOwnProperty(key)) {
            formData[key] = res[key]
            if (key === 'productType') {
              formData.productType = String(res.productType)
            }
            if (key === 'productCode') {
              // formData.productCode = Number(res.productCode)
            }
            
          }
        })
                    console.log('formData',formData);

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
    console.log('formData', initData,formData);
    
  }
}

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
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        const url = detailId.value ? updateProduct : createProduct
        const {productTempName, ...resData} = formData
        const newFormData = { ...resData }
        // 如果是编辑模式，添加ID
        if (detailId.value) {
          newFormData.id = detailId.value
        }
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