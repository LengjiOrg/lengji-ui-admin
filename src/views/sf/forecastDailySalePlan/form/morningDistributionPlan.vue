<template>
  <el-row :gutter="15" :model="modelData">
    <!-- 左侧部门树 -->
    <el-col :span="4" :xs="24">
      <ContentWrap class="h-1/1">
        <el-form :model="formData" label-width="auto">
          <el-form-item>
            <el-text size="large">早配比例参考日期 </el-text>
          </el-form-item>
          <el-form-item>
            <el-date-picker
              v-model="formData.referenceDate1"
              value-format="YYYY-MM-DD"
              type="date"
              :clearable="false"
            />
          </el-form-item>
          <el-form-item>
            <el-date-picker
              v-model="formData.referenceDate2"
              value-format="YYYY-MM-DD"
              type="date"
              :clearable="false"
            />
          </el-form-item>
          <el-form-item>
            <el-date-picker
              v-model="formData.referenceDate3"
              value-format="YYYY-MM-DD"
              type="date"
              :clearable="false"
            />
          </el-form-item>
        </el-form>
      </ContentWrap>
    </el-col>
    <el-col :span="20" :xs="24">
      <ContentWrap>
        <el-form
          class="-mb-15px"
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="50px"
        >
          <el-form-item label="门店" prop="store">
            <el-select
              v-model="queryParams.store"
              multiple
              collapse-tags
              collapse-tags-tooltip
              class="!w-240px"
              @change="handleQuery"
            >
              <el-option
                v-for="dict in storeSelectList"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="产品" prop="product">
            <el-select
              v-model="queryParams.product"
              multiple
              collapse-tags
              collapse-tags-tooltip
              class="!w-240px"
              @change="handleQuery"
            >
              <el-option
                v-for="dict in productSelectList"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button @click="handleQuery"
              ><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button
            >
            <el-button @click="resetQuery"
              ><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button
            >
          </el-form-item>
        </el-form>
      </ContentWrap>
      <ContentWrap>
        <el-auto-resizer>
          <template #default="{ width }">
            <el-table-v2 :columns="columns" :data="data" :width="width" :height="560" fixed />
          </template>
        </el-auto-resizer>
      </ContentWrap>
    </el-col>
  </el-row>
</template>
<script lang="ts" setup>
import { ProductInfoVO } from '@/api/base/goods'
import { storeInfoVO } from '@/api/base/shop'
import { ForecastDailySalePlanProductShopMorningDetailVO } from '@/api/sf/forecastDailySalePlan'
import { Column, ElIcon, ElInput } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import { withKeys } from 'vue'

const modelData = defineModel<any>()
const formData = ref({
  referenceDate1: modelData.value.shopItemMorningDisDate1,
  referenceDate2: modelData.value.shopItemMorningDisDate2,
  referenceDate3: modelData.value.shopItemMorningDisDate3
})

const queryParams = reactive({
  product: '',
  store: ''
})

const props = defineProps<{
  storeList: storeInfoVO[]
  productList: ProductInfoVO[]
  morningDistributionPlanList: ForecastDailySalePlanProductShopMorningDetailVO[]
}>()
const handleQuery = () => {
  data.value = props.morningDistributionPlanList
  if (queryParams.product.length) {
    data.value = data.value.filter((item) => {
      return queryParams.product.includes(item.productCode)
    })
  }

  if (queryParams.store.length) {
    data.value = data.value.filter((item) => {
      return queryParams.store.includes(item.shopCode)
    })
  }
}

const resetQuery = () => {
  queryParams.product = ''
  queryParams.store = ''
  data.value = props.morningDistributionPlanList
}

const productSelectList = props.productList.map((item) => ({
  label: item.productName,
  value: item.productCode
}))

const storeSelectList = props.storeList.map((item) => ({
  label: item.storeName,
  value: item.storeCode
}))

// 将FunctionalComponent改为使用h函数创建vnode
const InputCell = defineComponent({
  props: ['value', 'onChange', 'onBlur', 'onKeydownEnter', 'forwardRef'],
  setup(props) {
    return () =>
      h(ElInput, {
        modelValue: props.value,
        onInput: props.onChange,
        onBlur: props.onBlur,
        type: 'number',
        onKeydown: withKeys(props.onKeydownEnter, ['enter'])
        // ref: props.forwardRef
      })
  }
})
// 使用h函数创建虚拟节点
const createInputCell = (rowData, column) => {
  const onChange = (value: string) => {
    // 保存原始值
    rowData[column.dataKey!] = value

    // 计算确认计划数量
    if (column.dataKey === 'fixRatio' || column.dataKey === 'fixValue') {
      const forecast = parseFloat(rowData.morningPlan)
      const ratio = parseFloat(rowData.fixRatio)
      const fixed = parseFloat(rowData.fixValue)

      // 只有当数值有效时才计算
      if (!isNaN(forecast) && !isNaN(ratio) && !isNaN(fixed)) {
        rowData.morningConfirmPlan = (forecast * ratio + fixed).toFixed(2)
      }
    }
  }
  const onEnterEditMode = () => {
    rowData[column.dataKey! + 'Editing'] = true
  }

  const onExitEditMode = () => (rowData[column.dataKey! + 'Editing'] = false)

  return rowData[column.dataKey! + 'Editing']
    ? h(InputCell, {
        value: rowData[column.dataKey!],
        onChange,
        onBlur: onExitEditMode,
        onKeydownEnter: onExitEditMode
      })
    : h(
        'div',
        {
          class: ['table-v2-inline-editing-trigger', 'flex', 'items-center'],
          onClick: onEnterEditMode
        },
        [
          rowData[column.dataKey!],
          h(
            ElIcon,
            {
              class: 'ml-1',
              props: {
                size: 32,
                color: 'black'
              },
              on: {
                click: (e) => {
                  e.stopPropagation() // 阻止事件冒泡
                  onEnterEditMode()
                }
              }
            },
            [h(Edit)]
          )
        ]
      )
}

const columns: Column<any>[] = [
  { key: 'id', dataKey: 'id', title: 'ID', width: 100, hidden: true },
  { key: 'planId', dataKey: 'planId', title: '计划ID', width: 100, hidden: true },
  { key: 'shopCode', dataKey: 'shopCode', title: '门店代码', width: 120, hidden: true },
  { key: 'shopName', dataKey: 'shopName', title: '门店名称', width: 100 },
  { key: 'productCode', dataKey: 'productCode', title: '产品代码', width: 100, hidden: true },
  {
    key: 'productName',
    dataKey: 'productName',
    title: '产品名称',
    width: 120
  },
  {
    key: 'dailyTotalPlan',
    dataKey: 'dailyTotalPlan',
    title: '全天计划量',
    width: 100
  },
  {
    key: 'morningPlanRatio',
    dataKey: 'morningPlanRatio',
    title: '早配比例',
    width: 100
  },
  {
    key: 'yesterdayInventory',
    dataKey: 'yesterdayInventory',
    title: '昨日库存',
    width: 100
  },
  {
    key: 'morningPlan',
    dataKey: 'morningPlan',
    title: '早配量',
    width: 100
  },
  {
    key: 'fixRatio',
    dataKey: 'fixRatio',
    title: '调整系数',
    width: 100,
    cellRenderer: ({ rowData, column }) => createInputCell(rowData, column)
  },
  {
    key: 'fixValue',
    dataKey: 'fixValue',
    title: '调整值',
    width: 100,
    cellRenderer: ({ rowData, column }) => createInputCell(rowData, column)
  },
  {
    key: 'morningConfirmPlan',
    dataKey: 'morningConfirmPlan',
    title: '确认计划数量',
    width: 100
  }
]

const data = ref<ForecastDailySalePlanProductShopMorningDetailVO[]>([])
const initData = async () => {
  data.value = props.morningDistributionPlanList
}

initData()

defineExpose({ formData })
</script>
