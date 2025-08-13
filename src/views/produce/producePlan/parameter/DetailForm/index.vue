<template>
  <Dialog
    width="50%"
    v-model="dialogVisible"
    :title="mode === 'detail' ? '物料详情' : mode === 'add' ? '新建参数' : '编辑参数'"
    @close="handleClose"
  >
    <el-form
      :model="formData"
      inline
      label-width="180px"
      label-position="left"
      :rules="rules"
      ref="formRef"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item label="商品编码" prop="materialCode">
            <el-select
              :disabled="mode !== 'add'"
              v-model="formData.materialCode"
              :placeholder="mode === 'detail' ? '' : `请选择`"
              class="!w-190px"
              @change="handleMaterialChange"
              remote
              filterable
              remote-show-suffix
              :remote-method="getMaterialList"
              :loading="loading"
            >
              <el-option
                v-for="item in materialList"
                :key="item.value"
                :label="item.value"
                :value="item.value"
                ><span style="float: left">{{ item.label }}</span>
                <span style="float: right; font-size: 13px; color: var(--el-text-color-secondary)">
                  {{ item.value }}
                </span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商品名称" prop="materialName">
            <el-input disabled v-model="formData.materialName" placeholder="" class="!w-190px" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="产锅标准" prop="productionPotStandard">
            <el-input
              :disabled="mode === 'detail'"
              v-model="formData.productionPotStandard"
              :placeholder="mode === 'detail' ? '' : `请输入`"
              class="!w-190px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="原材料投入单锅标准(kg)" prop="rowMaterialPotStandard">
            <el-input
              :disabled="mode === 'detail'"
              v-model="formData.rowMaterialPotStandard"
              :placeholder="`请输入`"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="半成品投入单锅标准(kg)" prop="semiProductionPotStandard">
            <el-input
              :disabled="mode === 'detail'"
              v-model="formData.semiProductionPotStandard"
              :placeholder="mode === 'detail' ? '' : `请输入`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="成品产出单锅标准(kg)" prop="finalProductionPotStandard">
            <el-input
              :disabled="mode === 'detail'"
              v-model="formData.finalProductionPotStandard"
              :placeholder="mode === 'detail' ? '' : `请输入`"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="预留锅数" prop="reservedPot">
            <el-input
              :disabled="mode === 'detail'"
              v-model="formData.reservedPot"
              :placeholder="mode === 'detail' ? '' : `请输入`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="放大比例" prop="magnificationRatio">
            <el-input
              :disabled="mode === 'detail'"
              v-model="formData.magnificationRatio"
              :placeholder="mode === 'detail' ? '' : `请输入`"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button v-show="mode !== 'detail'" type="primary" @click="submit">保存</el-button>
        <el-button @click="handleClose">{{ mode === 'detail' ? '返回' : '取消' }}</el-button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, reactive } from 'vue'
import { addConfig, updateConfig, getConfig } from '@/api/produce/parameter'
import type { productionSinglePotConfigSaveReqVO } from '@/api/produce/parameter/types'
import { queryMaterial } from '@/api/base/material'
import { ElMessage } from 'element-plus'

defineOptions({
  name: 'ParameterDetailForm'
})
const props = defineProps({
  detailId: {
    type: String
  }
})
const dialogVisible = ref(false)
const materialList = ref<{ label: string; value: string }[]>([])

const initialAddForm: productionSinglePotConfigSaveReqVO & { materialName: string } = {
  materialCode: '',
  productionPotStandard: '',
  materialName: '',
  rowMaterialPotStandard: '',
  semiProductionPotStandard: '',
  finalProductionPotStandard: '',
  reservedPot: '',
  magnificationRatio: ''
}
const formData = reactive({ ...initialAddForm })
const formRef = ref()

const loading = ref(false)

const emit = defineEmits(['refresh-list'])

// 清除弹窗状态
const clearFormState = () => {
  // 重置表单数据
  Object.assign(formData, { ...initialAddForm })
  // 清除表单验证状态
  if (formRef.value) {
    formRef.value.clearValidate()
  }
  // 重置模式
  mode.value = 'add'
  // 清空物料列表
  materialList.value = []
}

// 处理弹窗关闭
const handleClose = () => {
  dialogVisible.value = false
  clearFormState()
}

const baseRules = {
  materialCode: [{ required: true, message: '请输入商品编码', trigger: 'change' }]
}
const rules = computed(() => {
  if (mode.value === 'detail' || mode.value === 'recall') {
    return {}
  }
  return reactive(baseRules)
})

// 获取详情
const getDetail = () => {
  if (!props.detailId) return
  try {
    getConfig(props.detailId).then((res) => {
      console.log('详情res', res)
      Object.assign(formData, {
        ...res
      })
    })
  } catch (error: any) {
    ElMessage.error(error.message)
  }
}
const handleMaterialChange = (val) => {
  console.log('val', val)
  formData.materialName = materialList.value.find((item) => item.value === val)?.label || ''
}
const getMaterialList = async (query?: string) => {
  loading.value = true
  let otherParams: { name?: string; code?: string } = {
    name: query
  }
  if (query && Number(query).toString().length === query.length) {
    otherParams = {
      code: query
    }
  }
  const res = await queryMaterial({ page: 1, pageSize: 100, classification: '1', ...otherParams })
  console.log('res', res)
  materialList.value = res.list.map((item) => ({
    label: item.name,
    value: item.code
  }))
  loading.value = false
}
const mode = ref('add')
const open = async (type) => {
  mode.value = type
  dialogVisible.value = true
  nextTick(() => {
    if (type === 'edit' || type === 'detail') getDetail()
    if (type === 'add' || type === 'edit') getMaterialList()
  })
}
const submit = async () => {
  await formRef.value.validate(async (valid, fields) => {
    // valid &&
    if (valid) {
      try {
        // 如果是编辑状态，添加 id
        let url = mode.value === 'edit' ? updateConfig : addConfig

        let params: productionSinglePotConfigSaveReqVO & { id?: string } = {
          materialCode: formData.materialCode,
          productionPotStandard: formData.productionPotStandard,
          rowMaterialPotStandard: formData.rowMaterialPotStandard,
          semiProductionPotStandard: formData.semiProductionPotStandard,
          finalProductionPotStandard: formData.finalProductionPotStandard,
          reservedPot: formData.reservedPot,
          magnificationRatio: formData.magnificationRatio
        }
        if (mode.value === 'edit') {
          params.id = props.detailId
        }

        const res = await url({
          ...params
        })
        if (res) {
          ElMessage.success(`${mode.value === 'edit' ? '编辑' : '新增'}成功`)
          dialogVisible.value = false
          clearFormState()
          emit('refresh-list')
        } else {
          ElMessage.error(`${mode.value === 'edit' ? '编辑' : '新增'}失败`)
        }
      } catch (error: any) {
        console.log('error', error)
      }
    }
  })
}

// watch(
//   () => formData.materialCode,
//   (val) => {
//     console.log('val', val)
//     formData.materialName = materialList.value.find((item) => item.value === val)?.label || ''
//   }
// )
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
