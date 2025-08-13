<template>
  <div>
    <!-- 操作按钮区 -->
    <div
      class="flex justify-between position-sticky top-0 bg-white z-10 p-10px border-1px border-solid border-[#ebeef5] rounded-[4px] rounded-bl-none rounded-br-none"
    >
      <div class="flex items-center align-center">
        <el-button
          :loading="exportLoading"
          type="success"
          plain
          v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:export']"
          @click="handleExport"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出Excel
        </el-button>
        <el-form label-width="100px">
          <el-form-item label="早配日期：" class="inline-block mb-0! ml-10px" :required="isAdd">
            <el-date-picker
              v-model="selectedDate"
              type="date"
              placeholder="选择日期"
              @change="handleDateChange"
              :disabled="isDetail || !isAdd"
            />
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-button
          v-if="!isDetail"
          type="primary"
          @click="handleSave"
          v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:save']"
          >保存</el-button
        >
        <el-button
          v-if="!isDetail"
          type="default"
          @click="handleCancel"
          v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:cancel']"
          >取消</el-button
        >
      </div>
    </div>
    <div class="table-config-container">
      <ContentWrap class="table-config-content rounded-tl-none! rounded-tr-none! border-t-none!">
        <el-row :gutter="10">
          <el-col :span="3">
            <ContentWrap>
              <el-form label-width="100px" label-position="top">
                <el-form-item label="批量调整比例:">
                  <el-input
                    v-model="modifyRate"
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    :disabled="isDetail"
                  />
                </el-form-item>
              </el-form>
              <div class="flex justify-end mb-10px w-full">
                <el-button
                  v-if="!isDetail"
                  type="primary"
                  @click="handleModifyRateConfirm"
                  v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:modify']"
                  >调整</el-button
                >
              </div>
            </ContentWrap>

            <ContentWrap>
              <el-form label-width="100px" label-position="top">
                <el-form-item label="批量调整商品:">
                  <div class="flex justify-end mb-10px w-full">
                    <el-button
                      v-if="!isDetail"
                      type="primary"
                      @click="handleAddProduct"
                      v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:add']"
                      >添加商品</el-button
                    >
                    <el-button
                      v-if="!isDetail"
                      type="primary"
                      @click="handleDeleteProduct"
                      v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:delete']"
                      >删除</el-button
                    >
                  </div>
                  <!-- 商品表格 -->
                  <el-table
                    v-loading="loading"
                    :data="productList"
                    ref="productTableRef"
                    @selection-change="handleProductSelectionChange"
                    max-height="400"
                    :disabled="isDetail"
                  >
                    <el-table-column v-if="!isDetail" type="selection" width="50" align="center" />
                    <el-table-column prop="productName" label="商品名" show-overflow-tooltip />
                  </el-table>
                </el-form-item>
              </el-form>
              <div class="flex justify-end mb-10px w-full">
                <el-button
                  v-if="!isDetail"
                  type="primary"
                  @click="handleModifyRateConfirm"
                  v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:modify']"
                  >调整</el-button
                >
              </div>
            </ContentWrap>
          </el-col>
          <el-col :span="17">
            <div style="width: 100%; height: 600px">
              <el-auto-resizer>
                <template #default="{ height, width }">
                  <el-table-v2
                    :key="tableKey"
                    :columns="virtualColumns"
                    :data="tableData"
                    :width="width"
                    :height="height"
                    :header-height="40"
                    v-loading="loading"
                    @cell-click="handleCellClick"
                    fixed
                  />
                </template>
              </el-auto-resizer>
            </div>
          </el-col>
          <el-col :span="4">
            <ContentWrap>
              <el-form label-width="100px" label-position="top">
                <el-form-item label="排除门店:">
                  <div class="flex justify-end mb-10px w-full">
                    <el-button
                      v-if="!isDetail"
                      type="primary"
                      @click="handleAddShop"
                      v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:add']"
                      >添加门店</el-button
                    >
                    <el-button
                      v-if="!isDetail"
                      type="primary"
                      @click="handleDeleteShop"
                      v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:delete']"
                      >删除</el-button
                    >
                  </div>
                  <!-- 门店表格 -->
                  <el-table
                    v-loading="loading"
                    :data="storeList"
                    ref="shopTableRef"
                    @selection-change="handleShopSelectionChange"
                    max-height="400"
                    :disabled="isDetail"
                  >
                    <el-table-column v-if="!isDetail" type="selection" width="30" align="center" />
                    <el-table-column prop="storeCode" label="门店编号" width="90" />
                    <el-table-column prop="storeName" label="店名" show-overflow-tooltip />
                  </el-table>
                </el-form-item>
              </el-form>
              <div class="flex justify-end mb-10px w-full">
                <el-button
                  v-if="!isDetail"
                  type="primary"
                  @click="handleModifyRateConfirm"
                  v-hasPermi="['delivery:deliveryPlanNineDeliveryDetail:modify']"
                  >调整</el-button
                >
              </div>
            </ContentWrap>
          </el-col>
        </el-row>
      </ContentWrap>
      <ProductDialog
        ref="productDialogRef"
        @confirm="handleProductConfirm"
        :selectedProductsProps="productList"
      />
      <ShopDialog
        ref="shopDialogRef"
        @confirm="handleShopConfirm"
        :selectedShopsProps="storeList"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, computed, nextTick, h } from 'vue'
import { ElMessage, ElInputNumber } from 'element-plus'
import { Column } from 'element-plus'
import {
  getNineDeliveryResult,
  updateNineDeliveryResult,
  createNineDeliveryResult,
  exportNineDeliveryResultDetail
} from '@/api/delivery/deliveryPlan/nineDelivery'
import { getMorningResultDetailList } from '@/api/delivery/deliveryPlan/morningResult'
import { useMessage } from '@/hooks/web/useMessage'
import download from '@/utils/download'
import { useRoute } from 'vue-router'
import router from '@/router'
import { useTagsViewStore } from '@/store/modules/tagsView'
import ProductDialog from './ProductDialog.vue'
import ShopDialog from './ShopDialog.vue'
import dayjs from 'dayjs'

const props = defineProps<{ type?: string }>()
const isDetail = computed(() => props.type === 'detail')
const isAdd = computed(() => props.type === 'add')

interface TableRowData {
  id?: string
  morningResultNo: string
  area: string
  storeCode: string
  storeName: string
  productCode: string
  productName: string
  price: number
  allDayPlan: number
  morningPlan: number
  storeStock: number
  afternoonStock: number
  morningPlanExcludeStock: number
  planModify: number
  nextDayOrder: number
  morningPlanIncludeOrder: number
  modify?: boolean
  [key: string]: any
}

const productDialogRef = ref()
const shopDialogRef = ref()
const route = useRoute()
const tableData = ref<TableRowData[]>([])
const exportLoading = ref(false)
const loading = ref(false)
const message = useMessage()
const tableKey = computed(() => `table-${Date.now()}`)
const productList = ref<any[]>([])
const selectedProducts = ref<any[]>([])
const selectedProductCodes = computed(() => {
  return productList.value.map((item) => item.productCode)
})

const modifyRate = ref(1)
const storeList = ref<any[]>([])
const selectedShops = ref<any[]>([])
const selectedShopCodes = computed(() => {
  return selectedShops.value.map((item) => item.storeCode)
})
const selectedDate = ref('')
const resultNo = ref('')
// 编辑状态管理
const editingCells = ref(new Set())
const EditingCell = ({ rowData, column, onUpdateValue }) => {
  return h(
    'div',
    {
      class: 'editing-cell yellowBg',
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }
    },
    [
      h(ElInputNumber, {
        modelValue: rowData[column.dataKey!],
        'onUpdate:modelValue': onUpdateValue,
        controls: false,
        ref: (el) => {
          if (el) {
            // 组件创建后自动聚焦
            nextTick(() => {
              const component = el as any
              const input = component.$el?.querySelector('.el-input__inner') as HTMLInputElement
              if (input) {
                input.focus()
              }
            })
          }
        },
        style: {
          width: '80px',
          height: '28px'
        },
        onBlur: () => {
          nextTick(() => {
            const rowIndex = tableData.value.findIndex((row) => row === rowData)
            stopEditing(rowIndex, column.dataKey!)
          })
        }
      })
    ]
  )
}

const getCellKey = (rowIndex: number, columnKey: string) => `${rowIndex}-${columnKey}`

const isEditing = (rowIndex: number, columnKey: string) => {
  return editingCells.value.has(getCellKey(rowIndex, columnKey))
}

const startEditing = (rowIndex: number, columnKey: string) => {
  if (isDetail.value) return // 在详情模式下不允许编辑
  // 清除所有其他编辑状态，确保同时只能编辑一个单元格
  editingCells.value.clear()
  editingCells.value.add(getCellKey(rowIndex, columnKey))
}

const stopEditing = (rowIndex: number, columnKey: string) => {
  editingCells.value.delete(getCellKey(rowIndex, columnKey))
}

// 停止所有编辑
const stopAllEditing = () => {
  editingCells.value.clear()
}

// 虚拟列表列定义
const virtualColumns = computed<Column[]>(() => [
  {
    key: 'storeName',
    dataKey: 'storeName',
    title: '店名',
    width: 140,
    cellRenderer: ({ rowData }) => rowData.storeName
  },

  {
    key: 'productName',
    dataKey: 'productName',
    title: '商品名',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.productName
  },
  {
    key: 'price',
    dataKey: 'price',
    title: '单价',
    width: 80,
    cellRenderer: ({ rowData }) => rowData.price
  },
  {
    key: 'morningPlanAfterModify',
    dataKey: 'morningPlanAfterModify',
    title: '减库存早配',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.morningPlanAfterModify
  },
  {
    key: 'newStorePlan',
    dataKey: 'newStorePlan',
    title: '计划调整',
    width: 120,
    cellRenderer: ({ rowData }) => rowData.newStorePlan
  },
  {
    key: 'distributeRatio',
    dataKey: 'distributeRatio',
    title: '分配比例',
    width: 110,
    cellRenderer: ({ rowData }) => rowData.distributeRatio
  },
  {
    key: 'totalOrder',
    dataKey: 'totalOrder',
    title: '合计订货',
    width: 110,
    cellRenderer: ({ rowData }) => rowData.totalOrder
  },

  {
    key: 'morningPlanIncludeOrder',
    dataKey: 'morningPlanIncludeOrder',
    title: '含订货早配',
    width: 120,
    cellRenderer: ({ rowData, rowIndex, column }) => {
      const editing = isEditing(rowIndex, 'morningPlanIncludeOrder')

      const onUpdateValue = (value: number) => {
        // 确保值是数字
        const numValue = Number(value) || 0
        rowData.morningPlanIncludeOrder = numValue
        rowData.modify = true
      }

      if (editing) {
        return h(EditingCell, {
          rowData,
          column,
          onUpdateValue
        })
      }

      return h(
        'div',
        {
          class: isDetail.value ? '' : 'editable-cell cursor-pointer yellowBg',
          onClick: isDetail.value
            ? undefined
            : () => startEditing(rowIndex, 'morningPlanIncludeOrder')
        },
        rowData.morningPlanIncludeOrder
      )
    }
  },
  {
    key: 'ninePlan',
    dataKey: 'ninePlan',
    title: '九点配',
    width: 120,
    cellRenderer: ({ rowData, rowIndex, column }) => {
      const editing = isEditing(rowIndex, 'ninePlan')

      const onUpdateValue = (value: number) => {
        // 确保值是数字
        const numValue = Number(value) || 0
        rowData.ninePlan = numValue
        rowData.modify = true
      }

      if (editing) {
        return h(EditingCell, {
          rowData,
          column,
          onUpdateValue
        })
      }

      return h(
        'div',
        {
          class: isDetail.value ? '' : 'editable-cell cursor-pointer yellowBg',
          onClick: isDetail.value ? undefined : () => startEditing(rowIndex, 'ninePlan')
        },
        rowData.ninePlan
      )
    }
  },
  {
    key: 'minimumWeight',
    dataKey: 'minimumWeight',
    title: '最小配量',
    width: 90,
    cellRenderer: ({ rowData }) => rowData.minimumWeight
  }
])

const productCodes = computed(() => {
  return productList.value.map((item) => item.productCode)
})
const excludeShopCodes = computed(() => {
  return storeList.value.map((item) => item.storeCode)
})
const handleCellClick = (row, column) => {
  if (isDetail.value) return // 在详情模式下不响应点击事件

  const columnKey = column.key
  const rowIndex = tableData.value.findIndex((r) => r === row)
  if (['morningPlanIncludeOrder', 'ninePlan'].includes(columnKey)) {
    if (isEditing(rowIndex, columnKey)) {
      stopEditing(rowIndex, columnKey)
    } else {
      startEditing(rowIndex, columnKey)
    }
  } else {
    // 点击其他列时停止所有编辑
    stopAllEditing()
  }
}

const getMorningList = async () => {
  loading.value = true
  const res = await getMorningResultDetailList({ resultDate: selectedDate.value })

  tableData.value = res.map((item) => {
    const [morningPlanIncludeOrder, ninePlan] = computedMorningPlanExcludeStockAndNinePlan({
      ...item,
      distributeRatio: modifyRate.value,
      morningPlanAfterModify: item.morningPlanExcludeStock,
      newStorePlan: item.planModify,
      totalOrder: item.nextDayOrder,
      minimumWeight: item.deliveryLeastWeight || 0
    })
    return {
      ...item,
      minimumWeight: item.deliveryLeastWeight || 0,
      morningPlanAfterModify: item.morningPlanExcludeStock,
      newStorePlan: item.planModify,
      distributeRatio: item.distributeRatio || 1,
      totalOrder: item.nextDayOrder,
      morningPlanIncludeOrder: morningPlanIncludeOrder.toFixed(2),
      ninePlan: ninePlan.toFixed(2)
    }
  })
  loading.value = false
}

const getList = async () => {
  loading.value = true
  try {
    const id = route.query.id as string
    const res = await getNineDeliveryResult(id)
    if (res.resultDate) {
      selectedDate.value = dayjs(res.resultDate).format('YYYY-MM-DD')
    }
    resultNo.value = res.resultNo
    tableData.value = res.detailsRespVOList
    modifyRate.value = res.batchModifyRatio || 1
    storeList.value = res.storeRespVOList
    productList.value = res.productRespVOList
    loading.value = false
  } catch (error: any) {
    message.error(error.message)
    loading.value = false
  }
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await exportNineDeliveryResultDetail({
      resultNo: resultNo.value
    })
    download.excel(data, '九点配结果明细列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const originalTableData = ref<TableRowData[]>([])

const handleSave = async () => {
  await message.exportConfirm('确定保存当前修改？')
  let tempTableData = JSON.parse(JSON.stringify(tableData.value)) as TableRowData[]
  let url = createNineDeliveryResult
  if (!isAdd.value) {
    tempTableData = tempTableData.filter((item) => item.modify)
    url = updateNineDeliveryResult
  }
  if (tempTableData.length === 0) {
    ElMessage.error('请先调整数据，再保存')
    return
  }
  try {
    const params = {
      id: route.query.id as string,
      resultNo: resultNo.value,
      resultDate: selectedDate.value,
      batchModifyRatio: modifyRate.value,
      detailsList: tempTableData.map((item) => ({
        id: item.id,
        storeCode: item.storeCode,
        productCode: item.productCode,
        price: item.price.toString(),
        morningPlanAfterModify: item.morningPlanAfterModify.toString(),
        newStorePlan: item.newStorePlan.toString(),
        distributeRatio: item.distributeRatio.toString(),
        totalOrder: item.totalOrder.toString(),
        morningPlanIncludeOrder: item.morningPlanIncludeOrder.toString(),
        ninePlan: item.ninePlan.toString(),
        minimumWeight: item.minimumWeight.toString()
      })),
      productList: productList.value.map((item) => item.productCode),
      storeList: storeList.value.map((item) => item.storeCode)
    }
    await url(params)
    ElMessage.success('保存成功')
    originalTableData.value = tempTableData
    const curRoute = router.currentRoute.value
    const tagsViewStore = useTagsViewStore()
    tagsViewStore.delView(curRoute)
    router.back()
  } catch (error: any) {
    ElMessage.error(error.message)
  }
}

const handleCancel = () => {
  const curRoute = router.currentRoute.value
  const tagsViewStore = useTagsViewStore()
  tagsViewStore.delView(curRoute)
  router.back()
}

const handleAddProduct = () => {
  productDialogRef.value.open()
}

const handleProductConfirm = (products: any[]) => {
  productList.value = products
}

const handleShopConfirm = (shops: any[]) => {
  storeList.value = shops
}

const handleProductSelectionChange = (selection: any[]) => {
  selectedProducts.value = selection
}

const handleShopSelectionChange = (selection: any[]) => {
  selectedShops.value = selection
}

const handleDeleteProduct = () => {
  productList.value = productList.value.filter(
    (item) => !selectedProductCodes.value.includes(item.productCode)
  )
}

const handleAddShop = () => {
  shopDialogRef.value.open()
}

const handleDeleteShop = () => {
  storeList.value = storeList.value.filter(
    (item) => !selectedShopCodes.value.includes(item.storeCode)
  )
}

const handleDateChange = (date: string) => {
  selectedDate.value = dayjs(date).format('YYYY-MM-DD')
  getMorningList()
}

const handleModifyRateConfirm = () => {
  tableData.value.forEach((item) => {
    if (excludeShopCodes.value.includes(item.storeCode)) {
      return
    }
    if (!productCodes.value.includes(item.productCode)) {
      return
    }
    item.distributeRatio = modifyRate.value
    const [morningPlanIncludeOrder, ninePlan] = computedMorningPlanExcludeStockAndNinePlan({
      ...item,
      distributeRatio: modifyRate.value
    })
    console.log('morningPlanIncludeOrder', morningPlanIncludeOrder, ninePlan)
    item.morningPlanIncludeOrder = morningPlanIncludeOrder.toFixed(2)
    item.ninePlan = ninePlan.toFixed(2)
    item.modify = true
  })
}

const computedMorningPlanExcludeStockAndNinePlan = (item: any) => {
  // 1. 如果(调整后早配 + 计划调整)* （1-分配比例） < 最小配量，则不拆分，返回 [调整后早配 + 计划调整+合计订货， 0]
  // 2. 如果(调整后早配 + 计划调整)* （1-分配比例） >= 最小配量，则拆分，返回 [（调整后早配 + 计划调整） * 分配比例+合计订货，（调整后早配 + 计划调整） *（1-分配比例）]
  // 3. 兜底，返回 [最小配货量 + 订货, 调整后早配 + 计划调整 - 最小配货量]
  const {
    distributeRatio = 1,
    newStorePlan, // planModify
    morningPlanAfterModify, // morningPlanAfterModify
    totalOrder, // totalOrder
    minimumWeight = 0
  } = item
  if ((morningPlanAfterModify + newStorePlan) * (1 - distributeRatio) < minimumWeight) {
    return [morningPlanAfterModify + newStorePlan + totalOrder, 0]
  } else if ((morningPlanAfterModify + newStorePlan) * (1 - distributeRatio) >= minimumWeight) {
    return [
      (morningPlanAfterModify + newStorePlan) * distributeRatio + totalOrder,
      (morningPlanAfterModify + newStorePlan) * (1 - distributeRatio)
    ]
  } else {
    return [
      minimumWeight + totalOrder,
      morningPlanAfterModify + newStorePlan - minimumWeight < 0
        ? 0
        : morningPlanAfterModify + newStorePlan - minimumWeight
    ]
  }
}

onMounted(() => {
  if (!isAdd.value) {
    getList()
  } else {
    selectedDate.value = dayjs(new Date()).format('YYYY-MM-DD')
    getMorningList()
  }
})
</script>

<style scoped>
/* 虚拟表格整体边框 */
:deep(.el-table-v2) {
  overflow: hidden;
  border: 1px solid #dcdfe6 !important;
  border-radius: 4px;
}

/* 表头样式 */
:deep(.el-table-v2__header) {
  background-color: #f5f7fa !important;
  border-bottom: 1px solid #dcdfe6;
}

:deep(.el-table-v2__header-row) {
  background-color: #f5f7fa !important;
}

/* 表头单元格边框 */
:deep(.el-table-v2__header-cell) {
  font-weight: 600;
  text-align: center !important;
  background-color: #f5f7fa !important;
  border-right: 1px solid #dcdfe6 !important;
  border-bottom: 1px solid #dcdfe6 !important;
}

/* 表头最后一列不显示右边框 */
:deep(.el-table-v2__header-cell:last-child) {
  border-right: none !important;
}

/* 数据单元格边框 */
:deep(.el-table-v2__cell) {
  display: flex;
  min-height: 32px;
  color: #606266;
  text-align: center;
  background-color: #fff;
  border-right: 1px solid #ebeef5 !important;
  border-bottom: 1px solid #ebeef5 !important;
  justify-content: center;
  align-items: center;
}

/* 数据行最后一列不显示右边框 */
:deep(.el-table-v2__cell:last-child) {
  border-right: none !important;
}

/* 数据行悬停效果 */
:deep(.el-table-v2__row:hover .el-table-v2__cell) {
  background-color: #f5f7fa !important;
}

/* 表格主体区域 */
:deep(.el-table-v2__body) {
  background-color: #fff;
}

.draggable-table {
  margin-bottom: 20px;
}

:deep(.editable-cell) {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  cursor: pointer;
  align-items: center;
  justify-content: center;
}

:deep(.editable-cell:hover) {
  background-color: #f5f7fa !important;
}

/* 详情模式下的样式 */
:deep(.el-table-v2__cell) {
  cursor: default;
}

:deep(.el-table-v2__cell.editable-cell) {
  cursor: pointer;
}

:deep(.el-table-v2__cell.editable-cell:hover) {
  background-color: #f5f7fa !important;
}

:deep(.editing-cell) {
  background-color: #e6f7ff !important;
}

:deep(.editing-input) {
  width: 100%;
  text-align: center;
  background: transparent;
  border: none;
  outline: none;
}

:deep(.yellowBg) {
  background: #fdf6ec !important;
}
</style>
