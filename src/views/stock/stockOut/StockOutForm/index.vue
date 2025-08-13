<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="66%">
    <el-form :model="formData" ref="formRef" :rules="formRules" label-width="140px" size="default">
      <!-- 基础信息 -->
      <div class="base-info">
        <section-title>基础信息</section-title>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划出库日期：" prop="businessDate">
              <el-date-picker value-format="YYYY-MM-DD" v-model="formData.businessDate" type="date" class="!w-240px" placeholder="请选择" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请部门：" prop="applicantDepartment">
              <el-tree-select
                filterable
                class="!w-240px"
                v-model="formData.applicantDepartment"
                :data="props.deptTree"
                :props="defaultProps"
                check-strictly
                placeholder="请选择申请部门"
                value-key="deptId"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出库类型：" prop="requisitionType">
              <el-select v-model="formData.requisitionType" class="!w-240px" placeholder="请选择">
                <el-option v-for="option in outTypes" :key="option.value" :label="option.label" :value="option.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注：" prop="memo">
              <el-input v-model="formData.memo" class="!w-240px" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>
    <!-- 申请物料明细 -->
    <div class="material-details">
      <section-title>申请物料明细</section-title>
      <el-row class="material-details-list" :gutter="20" v-for="(item, index) in materialItems" :key="index">
        <el-col :span="5">
          <el-form-item required label="物料编码：">
            <el-select
              filterable
              :filter-method="filterMaterialOption"
              v-model="item.materialCode"
              placeholder="请选择" class="!w-190px">
              <el-option
                v-for="material in filteredLocalOptions(materialList)"
                :key="material.value"
                :label="material.label"
                :value="material.value">
                  <span>{{ material.name }}</span>
                  <span>({{ material.code }})</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="物料名称：">
            {{findMaterialName(item['materialCode'])}}
            <!-- <el-input disabled v-model="findMaterialName(item['materialCode'])" placeholder="" class="!w-190px" /> -->
          </el-form-item>
        </el-col>
        <el-col :span="5">
          <el-form-item required label="申请数量：">
            <el-input type="number" v-model.number="item.plannedQty" placeholder="请输入" class="!w-180px">
              <template #append>{{findMaterialUnitName(item['materialCode'])}}</template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="5">
          <el-form-item required label="申请件数：">
            <el-input type="number" v-model.number="item.plannedPiecesQty" placeholder="请输入" class="!w-180px">
              <template #append>{{findMaterialPieceName(item['materialCode'])}}</template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="3">
          <el-button type="primary" @click="addMaterialItem"><Icon icon="ep:plus" /></el-button>
          <el-button
            type="danger"
            @click="removeMaterialItem(index)"
            v-if="materialItems.length > 1"
            ><Icon icon="ep:minus"
          /></el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 操作按钮 -->
    <div class="operation-buttons">
      <el-button type="primary" @click="save">保存</el-button>
      <el-button @click="cancel">取消</el-button>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import {
  queryMaterial,
} from '@/api/purchase'
import { createOut, getOut, updateOut } from '@/api/stock/outStock'
import { defaultProps } from '@/utils/tree'

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const message = useMessage() // 消息弹窗
const props = defineProps({
  deptTree: {
    type: Object,
    default: () => ({})
  }
})
const outTypes = ref([
  { label: '报损出库', value: '1' },
  { label: '样品领料', value: '2' },
  { label: '质检领料', value: '3' },
  { label: '食堂领料', value: '4' },
  { label: '低耗出库', value: '5' }
])
const formRules = reactive({
  businessDate: [{ required: true, message: '计划出库日期不能为空', trigger: 'blur' }],
  applicantDepartment: [{ required: true, message: '申请部门不能为空', trigger: 'blur' }],
  requisitionType: [{ required: true, message: '出库类型不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const formData = reactive({
  businessDate: '',
  applicantDepartment: '',
  requisitionType: '',
  memo: '',
})
const materialItems = ref([
  {
    materialCode: '',
    plannedQty: null,
    plannedPiecesQty: null
  }
])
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
// 找物料编码对应的物料名称
const findMaterialName = (materialCode) => {
  const material = materialList.value.find((item) => item.value === materialCode)
  return material ? material.name : ''
}
// 找物料编码对应的单位
const findMaterialPieceName = (materialCode) => {
  const material = materialList.value.find((item) => item.value === materialCode)
  return material ? material.piecesUnitName : ''
}
// 找物料编码对应的单位
const findMaterialUnitName = (materialCode) => {
  const material = materialList.value.find((item) => item.value === materialCode)
  return material ? material.unitName : ''
}
  // 获取物料列表
const getMaterialList = async () => {
  try {
    const res = await queryMaterial({
      pageNo: 1,
      pageSize: 100,
      pageFlag: false,
    })
    const supplierList = res.list.map((item) => {
      return {
        ...item,
        name: item.name,
        code: item.code,
        label: item.code,// `${item.name}(${item.code})`,
        value: item.code,
      }
    })
    // materialItems.value?.forEach((item) => {
    //   if (item.prop === 'materialCode') {
    //     item.options = supplierList
    //   }
    // })
    materialList.value = supplierList
  } catch (error) {
    console.error('获取物料列表失败:', error)
  }
}
// 重置所有内容
const resetForm = () => {
  formData.businessDate = ''
  formData.applicantDepartment = ''
  formData.requisitionType = ''
  formData.memo = ''
  materialItems.value = [{ // 重置物料明细
    materialCode: '',
    plannedQty: null,
    plannedPiecesQty: null
  }]
}
const detailId = ref() // 详情ID
const detailInfo = ref() // 详情数据
/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  detailId.value = id || '' // 记录详情ID
  dialogVisible.value = true
  resetForm();
  dialogTitle.value = type === 'edit' ? '编辑出库申请' : type === 'detail' ? '出库申请详情' : '新建出库申请' // t('action.' + type)
  formType.value = type
  getMaterialList();
  // 修改时，设置数据
  if (id) {
    try {
      const values = await getOut({id})
      const items = {
        businessDate: values.businessDate,
        applicantDepartment: values.applicantDepartment ? Number(values.applicantDepartment) : '',
        requisitionType: values.requisitionType,
        memo: values.memo,
      }
      Object.assign(formData, items);
      materialItems.value = values.detailsList.map((item) => ({
        materialCode: item.materialCode,
        plannedQty: item.plannedQty,
        plannedPiecesQty: item.plannedPiecesQty
      }))
      detailInfo.value = values // 记录详情数据
    } finally {
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗
const materialList = ref([]) // 物料列表

const addMaterialItem = () => {
  materialItems.value.push({
    materialCode: '',
    plannedQty: null,
    plannedPiecesQty: null
  })
}

const removeMaterialItem = (index) => {
  materialItems.value.splice(index, 1)
}
const validateMaterialItems = () => {
  const seenMaterialCodes = new Set();
  for (let i = 0; i < materialItems.value.length; i++) {
    const item = materialItems.value[i];

    if (!item.materialCode) {
      message.error(`物料编码不能为空`);
      return false;
    }
    
    if (seenMaterialCodes.has(String(item.materialCode))) {
      message.error(`物料编码 ${item.materialCode} 重复了，请检查`);
      return false;
    }
    seenMaterialCodes.add(String(item.materialCode));
    if (item.plannedQty === null || item.plannedQty <= 0) {
      message.error(`申请数量必须大于0`);
      return false;
    }

    if (item.plannedPiecesQty === null || item.plannedPiecesQty <= 0) {
      message.error(`申请件数必须大于0`);
      return false;
    }
  }

  return true;
};
const emit = defineEmits(['success'])
const save = () => {
  // 保存逻辑
  console.log('保存', formData)
  // 检测物料明细是否填写完整
  formRef.value.validate(async (valid) => {
    if (valid) {
      // 校验物料明细
      if (validateMaterialItems()) {
        // 所有校验通过，执行保存操作
        console.log('保存', formData, materialItems.value);
        // 调用 API 提交数据...
        const url = formType.value === 'edit' ? updateOut : createOut;
        const paramData = {
          ...formData,
          detailsList: materialItems.value
        }
        if (detailId.value) {
          paramData.id = detailId.value; // 如果是编辑，添加 ID
          paramData.requisitionNo = detailInfo.value.requisitionNo; // 保留原有的申请单号
        }
        const res = await url(paramData);
        if (res) {
          message.success(`${detailId.value ? '编辑' : '创建'}成功`);
          dialogVisible.value = false; // 关闭弹窗
          formRef.value.resetFields(); // 重置表单
          materialItems.value = [{ // 重置物料明细
            materialCode: '',
            plannedQty: null,
            plannedPiecesQty: null
          }];
          emit('success')
        } else {
          message.error(`${detailId.value ? '编辑' : '创建'}失败: ` + res.message);
        }
      }
    } else {
      console.log('表单校验失败');
      return false;
    }
  });
}

const cancel = () => {
  // 取消逻辑
  console.log('取消')
  dialogVisible.value = false;
  formRef.value.resetFields();
  materialItems.value = [{ // 重置物料明细
    materialCode: '',
    plannedQty: null,
    plannedPiecesQty: null
  }];
}
</script>

<style scoped>
.base-info,
.material-details {
  margin-bottom: 20px;
}
.material-details-list {
  padding-left: 15px;
}
.tips {
  margin-bottom: 20px;
}

.operation-buttons {
  text-align: center;
}
.material-details :deep(.el-input-group__append) {
  width: 50px;
}
</style>
