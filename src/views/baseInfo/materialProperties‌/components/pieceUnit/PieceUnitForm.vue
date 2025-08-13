<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item label="计件单位名称" prop="unitName">
        <el-input
          v-model="formData.unitName"
          placeholder="请输入计件单位名称"
          :disabled="isDetail"
        />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number
          v-model="formData.sort"
          :min="0"
          :max="999"
          :disabled="isDetail"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="备注" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          placeholder="请输入备注"
          :disabled="isDetail"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button v-if="!isDetail" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">{{ isDetail ? '关 闭' : '取 消' }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElForm } from 'element-plus'
import { createPieceUnit, updatePieceUnit } from '@/api/baseInfo/materialProperties'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'

const message = useMessage()
const { t } = useI18n()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const isDetail = ref(false)
const isCreate = ref(false)

const formRef = ref<InstanceType<typeof ElForm>>()
const formData = reactive({
  id: undefined,
  unitName: '',
  sort: 0,
  description: ''
})

const formRules = reactive({
  unitName: [{ required: true, message: '件单位名称不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '排序不能为空', trigger: 'blur' }]
})

const emit = defineEmits(['success'])

const open = async (type: string, row?: any) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  isDetail.value = type === 'detail'
  isCreate.value = type === 'create'
  resetForm()
  if (type === 'create') {
    formData.id = undefined
  } else {
    formData.id = row.id
    formData.unitName = row.unitName
    formData.sort = row.sort
    formData.description = row.description
  }
}

const resetForm = () => {
  formData.id = undefined
  formData.unitName = ''
  formData.sort = 0
  formData.description = ''
  formRef.value?.resetFields()
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      formLoading.value = true
      try {
        if (isCreate.value) {
          await handleCreatePieceUnit()
          message.success(t('common.createSuccess'))
        } else {
          await handleUpdatePieceUnit()
          message.success(t('common.updateSuccess'))
        }

        dialogVisible.value = false
        emit('success')
      } catch (error: any) {
        message.error(error.message)
      } finally {
        formLoading.value = false
      }
    }
  })
}

const handleCreatePieceUnit = async () => {
  await createPieceUnit({
    unitName: formData.unitName,
    sort: formData.sort,
    description: formData.description
  })
}

const handleUpdatePieceUnit = async () => {
  await updatePieceUnit({
    id: formData.id,
    unitName: formData.unitName,
    sort: formData.sort,
    description: formData.description
  })
}

defineExpose({
  open
})
</script>
