<template>
  <Dialog width="30%" v-model="dialogVisible" :title="dialogTitle" @close="handleClose">
    <el-form
      ref="ruleFormRef"
      style="max-width: 600px"
      :model="ruleForm"
      :rules="rules"
      label-width="auto"
      label-position="left"
    >
      <el-form-item prop="date" label="盘点日期" required>
        <el-date-picker
          v-model="ruleForm.date"
          type="date"
          aria-label="请选择盘点日期"
          placeholder="请选择盘点日期"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="选择盘点仓库" prop="warehouse" required>
        <el-select v-model="ruleForm.warehouse" placeholder="请选择盘点仓库" multiple>
          <el-option
            v-for="item in warehouseOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <span style="float: left">{{ item.label }}</span>
            <span style="float: right; font-size: 13px; color: var(--el-text-color-secondary)">
              {{ item.value }}
            </span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item prop="memo" label="备注">
        <el-input type="textarea" v-model="ruleForm.memo" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer text-center">
        <el-button type="primary" @click="onSubmit">保存</el-button>
        <el-button @click="handleClose">取消</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import dayjs from 'dayjs'
import { createCheck, queryCheckInfo, updateCheck } from '@/api/stock/materialStock/stockCheck'
import { WarehouseApi } from '@/api/base/warehouse'
interface RuleForm {
  date: string
  warehouse: string[]
  memo: string
}

const dialogTitle = ref('新建盘点计划')
const isUpdate = ref(false)
const detailId = ref('')

const ruleFormRef = ref<FormInstance>()
const ruleForm = reactive<RuleForm>({
  date: '',
  warehouse: [],
  memo: ''
})
const warehouseOptions = ref<{ label: string; value: string }[]>([])
const rules = reactive<FormRules<RuleForm>>({
  date: [
    {
      type: 'date',
      required: true,
      message: '请选择盘点日期',
      trigger: 'change'
    }
  ],

  warehouse: [
    {
      type: 'array',
      required: true,
      message: '请选择盘点仓库',
      trigger: 'change'
    }
  ]
})

const dialogVisible = ref(false)
const emit = defineEmits(['success'])

// 重置表单
const resetForm = () => {
  ruleForm.date = ''
  ruleForm.warehouse = []
  ruleForm.memo = ''
  ruleFormRef.value?.clearValidate()
}

// 获取列表
const getOptions = async () => {
  try {
    const res = await WarehouseApi.getWarehousePage({})
    warehouseOptions.value = res.list.map((item) => ({
      label: item.name,
      value: item.warehouseNo
    }))
  } catch (error) {
    console.error('error ====', error)
  }
}

const onSubmit = async () => {
  await ruleFormRef.value?.validate()
  const params = {
    planDate: dayjs(ruleForm.date).format('YYYY-MM-DD HH:mm:ss'),
    warehouseNoList: ruleForm.warehouse,
    description: ruleForm.memo
  }
  try {
    if (isUpdate.value) {
      await updateCheck({ ...params, id: detailId.value })
      ElMessage.success('更新成功')
    } else {
      await createCheck(params)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    resetForm() // 提交成功后重置表单

    emit('success')
  } catch (error) {
    console.error('error ====', error)
  }
}

const open = async (type, row) => {
  getOptions()
  resetForm() // 打开弹窗时重置表单
  if (type === 'update') {
    isUpdate.value = true
    dialogTitle.value = '编辑盘点计划'
    try {
      const res = await queryCheckInfo(row.id)
      ruleForm.date = res.planDate
      ruleForm.warehouse = res.warehouseNos.split(',')
      ruleForm.memo = res.description
      detailId.value = res.id
    } catch (error) {
      console.error('error ====', error)
    }
  } else {
    isUpdate.value = false
    dialogTitle.value = '新建盘点计划'
  }
  dialogVisible.value = true
}

// 监听弹窗关闭事件
const handleClose = () => {
  resetForm() // 关闭弹窗时重置表单
  dialogVisible.value = false
}

defineExpose({ open })
</script>
