<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="43%">
    <el-form
      ref="formRef"
      inline="true"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <section-title>基本信息</section-title>
      <el-form-item label="秤编码" prop="scaleCode">
        <el-input :disabled="formType == 'detail'" v-model="formData.scaleCode" placeholder="请输入秤编码" />
      </el-form-item>
      <el-form-item label="位置信息" prop="description">
        <el-input :disabled="formType == 'detail'" v-model="formData.description" placeholder="请输入位置信息" />
      </el-form-item>
      <section-title>关联仓库</section-title>
      <div class="warehouse-list">
        <el-row v-for="(item, idx) in warehouse" :key="idx"> 
          <el-col :span="10">
            <el-form-item required label="仓库编码：">
              <el-select
                :disabled="formType == 'detail'"
                filterable
                :filter-method="filterMaterialOption"
                v-model="item.warehouseNo"
                @change="updateWarehouseName(item)"
                placeholder="请选择" class="!w-190px">
                <el-option
                  v-for="material in filteredLocalOptions(materialList)"
                  :key="material.value"
                  :label="material.value"
                  :value="material.value">
                    <span>{{ material.name }}</span>
                    <span>({{ material.code }})</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="10">
          <el-form-item
            label="仓库名称"
          >
            <el-input
              v-model="item.warehouseName"
              placeholder="请输入仓库名称"
              disabled
              class="!w-200px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4" v-if="formType != 'detail'">
          <el-button type="primary" @click="addWarehouse(idx)"><Icon icon="ep:plus" /></el-button>
          <el-button type="danger" v-show="warehouse?.length > 1" @click="delWarehouse(idx)"><Icon icon="ep:minus" /></el-button>
        </el-col>
        </el-row>
        
      </div>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { WarehouseApi } from '@/api/base/warehouse'
import { createScale, updateScale, getScale } from '@/api/base/scale'

/** 物流车信息 表单 */
defineOptions({ name: 'ScaleForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  scaleCode: undefined,
})
const mobilePattern = /^1[3-9]\d{9}$/
const formRules = reactive({
  scaleCode: [{ required: true, message: '称编码', trigger: 'blur' }],
  description: [{ required: true, message: '位置信息', trigger: 'blur' }],
})
const formRef = ref() // 表单 Ref

const warehouse = ref([{
  warehouseName: '',
  warehouseCode: '',
}])
const addWarehouse = (index) => {
  warehouse.value.splice(index + 1, 0, {
    warehouseName: '',
    warehouseCode: '',
  })
}
const delWarehouse = (index) => {
  warehouse.value.splice(index, 1)
  // if (warehouse.value.length > 1) {
  //   warehouse.value.pop()
  // } else {
  //   message.warning('至少保留一个仓库')
  // }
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
const materialList = ref([])
  // 获取仓库列表
const getMaterialList = async () => {
  try {
    const res = await WarehouseApi.getWarehousePage({
      pageNo: 1,
      pageSize: 100,
      pageFlag: false,
    })
    const supplierList = res.list.map((item) => {
      return {
        ...item,
        name: item.name,
        code: item.warehouseNo,
        label: item.name,// `${item.name}(${item.code})`,
        value: item.warehouseNo,
      }
    })
    materialList.value = supplierList
  } catch (error) {
    console.error('获取物料列表失败:', error)
  }
}
const updateWarehouseName = (currentItem) => {
  const selectedMaterial = materialList.value.find(
    (material) => material.value === currentItem.warehouseNo
  );
  if (selectedMaterial) {
    currentItem.warehouseName = selectedMaterial.name;
  } else {
    currentItem.warehouseName = '';
  }
  console.log('currentItem',selectedMaterial,currentItem);
  
};
/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  getMaterialList()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const data = await getScale({id})
      formData.value = {
        description: data.description,
        scaleCode: data.scaleCode,
        id,
      }
      warehouse.value = data.warehouseRespVOList?.map(item => ({
        warehouseNo: item.warehouseNo,
        warehouseName: item.warehouseName,
      }))
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

const validateWarehouses = () => {
  for (const item of warehouse.value) {
    if (!item.warehouseNo) {
      message.error('请填写所有仓库编码');
      return false;
    }
  }
  return true;
};
/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 校验仓库编码是否都填写了
  if (!validateWarehouses()) {
    return;
  }
  // 提交请求
  formLoading.value = true
  try {
    const data = {...formData.value}
    const warehouseNos = warehouse.value.map(item => item.warehouseNo).join(',');
    data.warehouses = warehouseNos
    if (formType.value === 'create') {
      await createScale(data)
      message.success(t('common.createSuccess'))
    } else {
      await updateScale(data)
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
    scaleCode: undefined,
    description: undefined,
    phone: undefined,
  }
  formRef.value?.resetFields()
}
</script>