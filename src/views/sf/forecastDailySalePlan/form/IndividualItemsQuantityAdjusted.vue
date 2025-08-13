<template>
  <ContentWrap>
    <el-table :data="props.singleDayList" border style="width: 100%">
      <el-table-column prop="productName" label="品名" width="180" />
      <el-table-column prop="productForecastPlan" label="预测值" width="120" />
      <el-table-column label="修正系数" width="120">
        <template #default="{ row, $index }">
          <el-form :model="row" :ref="(el) => setFormRef(el, $index)" :rules="rules">
            <el-form-item prop="fixRatio">
              <el-input v-model.number="row.fixRatio" type="number" step="any" />
            </el-form-item>
          </el-form>
        </template>
      </el-table-column>
      <el-table-column label="修正值" width="120">
        <template #default="{ row, $index }">
          <el-form :model="row" :ref="(el) => setFormRef(el, $index)" :rules="rules">
            <el-form-item prop="fixValue">
              <el-input v-model.number="row.fixValue" type="number" />
            </el-form-item>
          </el-form>
        </template>
      </el-table-column>
      <el-table-column label="修正后值" width="120">
        <template #default="{ row }">
          {{ computedFixValue(row) }}
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { FormItemRule } from 'element-plus'
import { ForecastDailySalePlanProductDetailVO } from '@/api/sf/forecastDailySalePlan'

const props = defineProps<{
  singleDayList: ForecastDailySalePlanProductDetailVO[]
}>()

// 表单引用集合
const formRefs = ref<any>([])

// 设置表单引用
const setFormRef = (el: any, index: number) => {
  formRefs.value[index] = el
}

// 校验规则
const rules: Record<string, FormItemRule[]> = {
  fixRatio: [
    { required: true, message: '修正系数不能为空', trigger: 'blur' },
    { type: 'number', min: 0, message: '修正系数必须为非负数', trigger: 'blur' }
  ],
  fixValue: [
    { required: true, message: '修正值不能为空', trigger: 'blur' },
    { type: 'number', message: '修正值必须为数字', trigger: 'blur' }
  ]
}

// 动态计算修正后值
const computedFixValue = (row: ForecastDailySalePlanProductDetailVO) => {
  return row.productForecastPlan * row.fixRatio + row.fixValue
}

// 暴露给父组件的校验方法
const validate = async (): Promise<boolean> => {
  let allValid = true
  for (let i = 0; i < formRefs.value.length; i++) {
    const valid = await new Promise<boolean>((resolve) => {
      formRefs.value[i]?.validate((valid: boolean) => resolve(valid))
    })
    if (!valid) allValid = false
  }
  return allValid
}

defineExpose({ validate })
</script>

<style lang="scss" scoped>
.el-table {
  margin-top: 20px;
}
</style>
