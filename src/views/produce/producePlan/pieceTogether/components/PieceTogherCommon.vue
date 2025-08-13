<template>
  <section-title>基础信息 </section-title>
  <ContentWrap>
    <el-form :inline="true" class="-mb-15px demo-form-inline" label-width="120">
      <el-form-item label="生产日期:">
        <el-date-picker
          v-model="detailForm.productionDate"
          type="date"
          placeholder="选择日期"
          class="w-150px!"
          :disabled="isDetail"
        />
      </el-form-item>
      <el-form-item label="今日日期:">
        <el-date-picker
          v-model="detailForm.curDate"
          type="date"
          disabled
          placeholder="选择日期"
          class="w-150px!"
        />
      </el-form-item>
      <el-form-item label="整锅凑锅系数:">
        <el-input-number
          v-model="detailForm.fullPotCoefficient"
          :controls="false"
          class="w-150px!"
          :disabled="isDetail"
        />
      </el-form-item>
      <el-form-item label="半锅凑锅系数:">
        <el-input-number
          v-model="detailForm.halfPotCoefficient"
          :controls="false"
          class="w-150px!"
          :disabled="isDetail"
        />
      </el-form-item>
      <el-form-item label="放大量凑锅系数:">
        <el-input-number
          v-model="detailForm.magnificationPotCoefficient"
          :controls="false"
          class="w-150px!"
          :disabled="isDetail"
        />
      </el-form-item>
    </el-form>
  </ContentWrap>
  <section-title>计划数据</section-title>
  <div
    class="flex justify-between position-sticky top-0 bg-white z-10 p-10px border-1px border-solid border-[#ebeef5] rounded-[4px] rounded-bl-none rounded-br-none"
  >
    <div>
      <el-button
        v-if="!isDetail"
        type="primary"
        plain
        @click="handleLoadDemand"
        v-hasPermi="['produce:producePlanPieceTogetherDetail:load']"
      >
        <Icon icon="ep:connection" class="mr-5px" /> 加载需求量
      </el-button>
      <el-button
        v-if="!isDetail"
        type="primary"
        plain
        @click="handleRefresh"
        v-hasPermi="['produce:producePlanPieceTogetherDetail:refresh']"
      >
        <Icon icon="ep:refresh" class="mr-5px" /> 刷新参数
      </el-button>
      <el-button
        v-if="!isDetail"
        type="primary"
        plain
        @click="handleInSertRow"
        v-hasPermi="['produce:producePlanPieceTogetherDetail:insert']"
      >
        <Icon icon="ep:edit" class="mr-5px" /> 插入行
      </el-button>
      <el-button
        :loading="exportLoading"
        type="success"
        plain
        v-hasPermi="['produce:producePlanPieceTogetherDetail:export']"
        @click="handleExport"
      >
        <Icon icon="ep:download" class="mr-5px" /> 导出Excel
      </el-button>
    </div>
    <div>
      <el-button
        v-if="!isDetail"
        type="primary"
        @click="handleSave"
        v-hasPermi="['produce:producePlanPieceTogetherDetail:save']"
      >
        保存
      </el-button>
      <el-button
        v-if="!isDetail"
        type="default"
        @click="handleCancel"
        v-hasPermi="['produce:producePlanPieceTogetherDetail:cancel']"
      >
        取消
      </el-button>
    </div>
  </div>
  <div class="table-config-container">
    <ContentWrap class="table-config-content rounded-tl-none! rounded-tr-none! border-t-none!">
      <el-table
        :key="tableKey"
        :data="tableData"
        border
        ref="tableRef"
        class="draggable-table"
        style="width: 100%"
        v-loading="loading"
        highlight-current-row
        @row-click="handleRowClick"
        @cell-click="handleCellClick"
      >
        <el-table-column prop="productName" label="商品名" width="120">
          <template #default="{ row }">
            <el-select
              v-if="!row.productName"
              v-model="row.productName"
              placeholder="请选择商品"
              filterable
              remote
              :remote-method="getMaterialList"
              style="width: 100%"
              @change="handleProductNameChange(row, $event)"
            >
              <el-option
                v-for="item in materialList"
                :key="item.value"
                :label="item.label"
                :value="item.label"
              />
            </el-select>
            <span v-else>{{ row.productName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="magnificationRatio"
          label="放大比例"
          width="100"
          :formatter="(row) => Number(row.magnificationRatio).toFixed(2)"
        />
        <el-table-column label="单锅标准" width="300" class-name="yellowBg">
          <el-table-column
            prop="fullSinglePotStandard"
            label="整锅(kg)"
            width="100"
            class-name="yellowBg"
          >
            <template #default="{ row, $index }">
              <div
                v-if="
                  editingCell?.rowIndex === $index &&
                  editingCell?.columnKey === 'fullSinglePotStandard'
                "
                class="editing-cell"
              >
                <el-input-number
                  v-model="editingValue"
                  class="editing-input"
                  @blur="handleEditComplete"
                  @keydown="handleKeydown"
                  ref="editInput"
                  :controls="false"
                  :min="0"
                  :max="999999999"
                />
              </div>
              <div v-else class="editable-cell cursor-pointer">
                {{ Number(row.fullSinglePotStandard).toFixed(2) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="halfSinglePotStandard"
            label="半锅(kg)"
            width="100"
            class-name="yellowBg"
          >
            <template #default="{ row, $index }">
              <div
                v-if="
                  editingCell?.rowIndex === $index &&
                  editingCell?.columnKey === 'halfSinglePotStandard'
                "
                class="editing-cell"
              >
                <el-input-number
                  v-model="editingValue"
                  class="editing-input"
                  @blur="handleEditComplete"
                  @keydown="handleKeydown"
                  ref="editInput"
                  :controls="false"
                  :min="0"
                  :max="999999999"
                />
              </div>
              <div v-else class="editable-cell cursor-pointer">
                {{ Number(row.halfSinglePotStandard).toFixed(1) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="rawMaterialPotStandard"
            label="原材料(kg)"
            width="100"
            class-name="yellowBg"
          >
            <template #default="{ row, $index }">
              <div
                v-if="
                  editingCell?.rowIndex === $index &&
                  editingCell?.columnKey === 'rawMaterialPotStandard'
                "
                class="editing-cell"
              >
                <el-input-number
                  v-model="editingValue"
                  class="editing-input"
                  @blur="handleEditComplete"
                  @keydown="handleKeydown"
                  ref="editInput"
                  :controls="false"
                  :min="0"
                  :max="999999999"
                />
              </div>
              <div v-else class="editable-cell cursor-pointer">
                {{ row.rawMaterialPotStandard }}
              </div>
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column prop="demandQuantity" label="需求量(kg)" width="100" class-name="yellowBg">
          <template #default="{ row, $index }">
            <div
              v-if="editingCell?.rowIndex === $index && editingCell?.columnKey === 'demandQuantity'"
              class="editing-cell"
            >
              <el-input-number
                v-model="editingValue"
                class="editing-input"
                @blur="handleEditComplete"
                @keydown="handleKeydown"
                ref="editInput"
                :controls="false"
                :min="0"
                :max="999999999"
              />
            </div>
            <div v-else class="editable-cell cursor-pointer">
              {{ row.demandQuantity }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="magnificationQuantity" label="放大量(kg)" width="100" />
        <el-table-column
          prop="eveningStock"
          label="晚上库存(kg)"
          width="120"
          :formatter="(row) => Number(row.eveningStock).toFixed(2)"
        />
        <el-table-column
          prop="orderQuantity"
          label="订货量(kg)"
          width="100"
          :formatter="(row) => Number(row.orderQuantity).toFixed(2)"
        />
        <el-table-column
          prop="emptyDishAdjust"
          label="空盘调整(kg)"
          width="120"
          :formatter="(row) => Number(row.emptyDishAdjust).toFixed(2)"
        />
        <el-table-column prop="forecastProductionQuantity" label="预估生产量(kg)" width="130" />
        <el-table-column
          prop="potNum"
          label="锅数"
          width="80"
          :formatter="(row) => Number(row.potNum).toFixed(2)"
        />
        <el-table-column prop="potNumInteger" label="整锅数量" width="100" />
        <el-table-column label="剩余量占比" width="300">
          <el-table-column
            prop="fullLeftPotRatio"
            label="单锅标准"
            width="100"
            :formatter="(row) => Number(row.fullLeftPotRatio).toFixed(2)"
          />
          <el-table-column
            prop="halfLeftPotRatio"
            label="半锅标准"
            width="100"
            :formatter="(row) => Number(row.halfLeftPotRatio).toFixed(2)"
          />
          <el-table-column
            prop="magnificationLeftRatio"
            label="放大量"
            width="100"
            :formatter="(row) => Number(row.magnificationLeftRatio).toFixed(2)"
          />
        </el-table-column>
        <el-table-column label="凑锅情况" width="160">
          <el-table-column prop="fullPotSituation" label="整锅" width="80" />
          <el-table-column prop="halfPotSituation" label="半锅" width="80" />
        </el-table-column>
        <el-table-column prop="finalLeftQuantity" label="最终剩余量" width="100" />

        <el-table-column prop="finalPotNum" label="最终锅数" width="100" class-name="yellowBg">
          <template #default="{ row, $index }">
            <div
              v-if="editingCell?.rowIndex === $index && editingCell?.columnKey === 'finalPotNum'"
              class="editing-cell"
            >
              <el-input-number
                v-model="editingValue"
                class="editing-input"
                @blur="handleEditComplete"
                @keydown="handleKeydown"
                ref="editInput"
                :controls="false"
                :min="0"
                :max="999999999"
              />
            </div>
            <div v-else class="editable-cell cursor-pointer">
              {{ row.finalPotNum }}
            </div>
          </template>
        </el-table-column>

        <el-table-column
          prop="finalProductionQuantity"
          label="最终产量(kg)"
          width="120"
          class-name="yellowBg"
        >
          <template #default="{ row, $index }">
            <div
              v-if="
                editingCell?.rowIndex === $index &&
                editingCell?.columnKey === 'finalProductionQuantity'
              "
              class="editing-cell"
            >
              <el-input-number
                v-model="editingValue"
                class="editing-input"
                @blur="handleEditComplete"
                @keydown="handleKeydown"
                ref="editInput"
                :controls="false"
                :min="0"
                :max="999999999"
              />
            </div>
            <div v-else class="editable-cell cursor-pointer">
              {{ row.finalProductionQuantity }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right" v-if="!isDetail">
          <template #default="{ row }">
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
              v-hasPermi="['produce:producePlanPieceTogetherDetail:delete']"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </ContentWrap>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted, computed, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

import { createPot, getPot, updatePot, exportPotDetail } from '@/api/produce/pieceTogether/index'
import { getConfigList } from '@/api/produce/parameter'

import { useMessage } from '@/hooks/web/useMessage'
import download from '@/utils/download'
import { useRoute } from 'vue-router'
import { queryMaterial } from '@/api/base/material'
import router from '@/router'
import { useTagsViewStore } from '@/store/modules/tagsView'

const props = defineProps<{ type?: string }>()
const isDetail = computed(() => props.type === 'detail')
const isAdd = computed(() => props.type === 'add')

// 定义表格行数据类型
interface TableRowData {
  id?: string
  productCode: string
  productName: string
  magnificationRatio: string
  fullSinglePotStandard: string
  halfSinglePotStandard: string
  rawMaterialPotStandard: string
  demandQuantity: string
  magnificationQuantity: string
  eveningStock: string
  orderQuantity: string
  emptyDishAdjust: string
  forecastProductionQuantity: string
  potNum: string
  potNumInteger: string
  fullLeftPotRatio: string
  halfLeftPotRatio: string
  magnificationLeftRatio: string
  fullPotSituation: string
  halfPotSituation: string
  finalLeftQuantity: string
  finalPotNum: string
  finalProductionQuantity: string
  [key: string]: any
}

// 使用 useRoute 获取路由信息
const route = useRoute()

// 表格数据
const tableData = ref<TableRowData[]>([])
const exportLoading = ref(false) // 导出的加载中
const loading = ref(false) // 表格加载状态
const isEditing = ref(false) // 编辑状态
const message = useMessage()

// 强制重新渲染的计算属性
const tableKey = computed(() => `table-${isEditing.value ? 'edit' : 'view'}-${Date.now()}`)

const detailForm = reactive({
  curDate: '',
  productionDate: '',
  fullPotCoefficient: 0,
  halfPotCoefficient: 0,
  magnificationPotCoefficient: 0,
  productionNo: ''
})

const materialList = ref<{ label: string; value: string }[]>([])

// 编辑状态管理
const editingCell = ref<{ rowIndex: number; columnKey: string } | null>(null)
const editingValue = ref(0)

const getMaterialList = async (query?: string) => {
  let otherParams: { name?: string; code?: string } = {
    name: query
  }
  if (query && Number(query).toString().length === query.length) {
    otherParams = {
      code: query
    }
  }
  const res = await queryMaterial({ page: 1, pageSize: 100, classification: '1', ...otherParams })
  materialList.value = res.list.map((item) => ({
    label: item.name,
    value: item.code
  }))
}

const handleLoadDemand = () => {
  console.log('加载需求量')
  // #TODO： 需求量：点击加载需求量刷新数据，数据源于模型，四舍五入，保留整数，支持编辑；
  message.warning('加载需求量功能还在开发中')
}

const handleRefresh = () => {
  if (tableData.value.length > 0) {
    tableData.value.forEach((row) => {
      handleChangeRelatedRowData(row)
    })
  }
}

// 开始编辑
const startEdit = (rowIndex: number, columnKey: string, value: any) => {
  if (isDetail.value) return
  editingCell.value = { rowIndex, columnKey }
  editingValue.value = value
  // 聚焦到输入框
  nextTick(() => {
    const input = document.querySelector(
      '.editing-cell .el-input-number .el-input__inner'
    ) as HTMLInputElement
    if (input) {
      input.focus()
      input.select()
    }
  })
}

// 处理单元格点击编辑
const handleCellClick = (row, column, cell, event) => {
  const columnKey = column.property
  const rowIndex = tableData.value.findIndex((r) => r === row)

  // 检查列是否可编辑
  const isEditable = [
    'fullSinglePotStandard',
    'halfSinglePotStandard',
    'rawMaterialPotStandard',
    'demandQuantity',
    'finalPotNum',
    'finalProductionQuantity'
  ].includes(columnKey)
  if (isEditable) {
    startEdit(rowIndex, columnKey, row[columnKey])
  }
}

// 处理编辑完成
const handleEditComplete = () => {
  if (editingCell.value) {
    const { rowIndex, columnKey } = editingCell.value
    const newValue = editingValue.value

    // 更新数据
    tableData.value[rowIndex][columnKey] = newValue

    const targetRow = tableData.value[rowIndex]

    const fullSinglePotStandard = Number(targetRow.fullSinglePotStandard)
    const magnificationQuantity = Number(targetRow.magnificationQuantity)
    const halfSinglePotStandard = Number(targetRow.halfSinglePotStandard)
    const forecastProductionQuantity = Number(targetRow.forecastProductionQuantity)
    switch (columnKey) {
      case 'fullSinglePotStandard':
      case 'halfSinglePotStandard':
      case 'rawMaterialPotStandard':
      case 'demandQuantity':
        handleChangeRelatedRowData(targetRow)
        break
      case 'finalPotNum':
        const finalPotNum = Number(newValue)

        // 最终产量：=最终锅数*单锅标准_整锅，四舍五入，取整，可编辑；
        const finalProductionQuantity = Math.round(finalPotNum * fullSinglePotStandard)
        targetRow.finalProductionQuantity = finalProductionQuantity.toString()

        // 最终剩余量：=预估生产量-最终产量？，如果小于0，则取0，不可编辑；
        let finalLeftQuantity = forecastProductionQuantity - finalProductionQuantity
        if (finalLeftQuantity < 0) {
          finalLeftQuantity = 0
        }
        targetRow.finalLeftQuantity = finalLeftQuantity.toString()

        // 剩余量占比_放大量：=最终剩余量/放大量，保留两位小数，不可编辑；若剩余量占比_放大量>=放大量凑锅系数，①如果单锅标准_半锅不为空且不等于单锅标准_整锅，则凑锅情况_半锅+1;②如果单锅标准_半锅为空或者等于单锅标准_整锅，则凑锅情况_整锅+1；
        const magnificationLeftRatio = magnificationQuantity
          ? finalLeftQuantity / magnificationQuantity
          : 0
        targetRow.magnificationLeftRatio = magnificationLeftRatio.toFixed(2)

        if (magnificationLeftRatio >= detailForm.magnificationPotCoefficient) {
          if (halfSinglePotStandard && halfSinglePotStandard !== fullSinglePotStandard) {
            targetRow.halfPotSituation = (Number(targetRow.halfPotSituation) + 1).toString()
          } else {
            targetRow.fullPotSituation = (Number(targetRow.fullPotSituation) + 1).toString()
          }
        }
        break
      case 'finalProductionQuantity':
        const tempFinalProductionQuantity = Number(newValue)

        // 剩余量占比_放大量：=最终剩余量/放大量，保留两位小数，不可编辑；若剩余量占比_放大量>=放大量凑锅系数，①如果单锅标准_半锅不为空且不等于单锅标准_整锅，则凑锅情况_半锅+1;②如果单锅标准_半锅为空或者等于单锅标准_整锅，则凑锅情况_整锅+1；
        const tempMagnificationLeftRatio = magnificationQuantity
          ? tempFinalProductionQuantity / magnificationQuantity
          : 0
        targetRow.magnificationLeftRatio = tempMagnificationLeftRatio.toFixed(2)

        if (tempMagnificationLeftRatio >= detailForm.magnificationPotCoefficient) {
          if (halfSinglePotStandard && halfSinglePotStandard !== fullSinglePotStandard) {
            targetRow.halfPotSituation = (Number(targetRow.halfPotSituation) + 1).toString()
          } else {
            targetRow.fullPotSituation = (Number(targetRow.fullPotSituation) + 1).toString()
          }
        }
        break
    }
    // 清除编辑状态
    editingCell.value = null
    editingValue.value = 0
  }
}

// 处理编辑取消
const handleEditCancel = () => {
  editingCell.value = null
  editingValue.value = 0
}

// 处理键盘事件
const handleKeydown = (event) => {
  if (event.key === 'Enter') {
    handleEditComplete()
  } else if (event.key === 'Escape') {
    handleEditCancel()
  }
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const id = route.query.id as string
    const res = await getPot(id)
    console.log('res', res)
    detailForm.curDate = res.curDate
    detailForm.productionDate = res.productionDate
    detailForm.fullPotCoefficient = res.fullPotCoefficient
    detailForm.halfPotCoefficient = res.halfPotCoefficient
    detailForm.magnificationPotCoefficient = res.magnificationPotCoefficient
    detailForm.productionNo = res.productionNo
    tableData.value = res.detailsRespVOList
    loading.value = false
  } catch (error: any) {
    message.error(error.message)
    loading.value = false
  }
}

const selectedRowIndex = ref<number | null>(null)

const handleRowClick = (row) => {
  selectedRowIndex.value = tableData.value.findIndex((r) => r === row)
}

const handleInSertRow = () => {
  const newRow = {
    productCode: '',
    productName: '',
    magnificationRatio: 0,
    fullSinglePotStandard: 0,
    halfSinglePotStandard: 0,
    rawMaterialPotStandard: 0,
    demandQuantity: 0,
    magnificationQuantity: 0,
    eveningStock: 0,
    orderQuantity: 0,
    emptyDishAdjust: 0,
    forecastProductionQuantity: 0,
    potNum: 0,
    potNumInteger: 0,
    fullLeftPotRatio: 0,
    halfLeftPotRatio: 0,
    fullPotSituation: 0,
    halfPotSituation: 0,
    magnificationLeftRatio: 0,
    finalLeftQuantity: 0,
    finalPotNum: 0,
    finalProductionQuantity: 0
  }
  let targetIndex = selectedRowIndex.value
  if (targetIndex === null) {
    targetIndex = tableData.value.length - 1
  }
  tableData.value.splice(targetIndex + 1, 0, newRow as never)
  selectedRowIndex.value = targetIndex + 1
}

// 删除行
const handleDelete = async (row) => {
  // 这里可以根据实际需求实现删除逻辑
  // 例如弹窗确认后从 tableData.value 中移除该行
  // 导出的二次确认
  await message.confirm('确定删除该行吗？')
  const idx = tableData.value.findIndex((item) => item === row)
  if (idx !== -1) tableData.value.splice(idx, 1)
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportPotDetail({ productionNo: detailForm.productionNo })
    download.excel(data, '凑锅计划数据列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const originalTableData = ref<TableRowData[]>([])
const originalDetailForm = ref<any>({})

const handleSave = async () => {
  // 这里应调用保存接口
  const tempTableData = JSON.parse(JSON.stringify(tableData.value)) as TableRowData[]
  const tempDetailForm = JSON.parse(JSON.stringify(detailForm))
  const url = isAdd.value ? createPot : updatePot
  try {
    const params = {
      id: route.query.id as string,
      productionDate: dayjs(tempDetailForm.productionDate).format('YYYY-MM-DD'),
      curDate: dayjs(tempDetailForm.curDate).format('YYYY-MM-DD'),
      fullPotCoefficient: tempDetailForm.fullPotCoefficient,
      halfPotCoefficient: tempDetailForm.halfPotCoefficient,
      magnificationPotCoefficient: tempDetailForm.magnificationPotCoefficient,
      detailsList: tempTableData.map((item) => {
        return {
          id: item.id,
          productCode: item.productCode,
          magnificationRatio: item.magnificationRatio,
          fullSinglePotStandard: item.fullSinglePotStandard,
          halfSinglePotStandard: item.halfSinglePotStandard,
          rawMaterialPotStandard: item.rawMaterialPotStandard,
          demandQuantity: item.demandQuantity,
          magnificationQuantity: item.magnificationQuantity,
          eveningStock: item.eveningStock,
          orderQuantity: item.orderQuantity,
          emptyDishAdjust: item.emptyDishAdjust,
          forecastProductionQuantity: item.forecastProductionQuantity,
          potNum: item.potNum,
          potNumInteger: item.potNumInteger,
          fullLeftPotRatio: item.fullLeftPotRatio,
          halfLeftPotRatio: item.halfLeftPotRatio,
          magnificationLeftRatio: item.magnificationLeftRatio,
          fullPotSituation: item.fullPotSituation,
          halfPotSituation: item.halfPotSituation,
          finalLeftQuantity: item.finalLeftQuantity,
          finalPotNum: item.finalPotNum,
          finalProductionQuantity: item.finalProductionQuantity
        }
      })
    }
    await url(params)

    ElMessage.success('保存成功')
    originalTableData.value = tempTableData
    originalDetailForm.value = tempDetailForm
    // 关闭当前标签页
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

const handleChangeRelatedRowData = (row: TableRowData) => {
  // 转换为数字进行计算
  const magnificationRatio = Number(row.magnificationRatio)
  const fullSinglePotStandard = Number(row.fullSinglePotStandard)
  const halfSinglePotStandard = Number(row.halfSinglePotStandard)
  const demandQuantity = Number(row.demandQuantity)
  const eveningStock = Number(row.eveningStock)
  const orderQuantity = Number(row.orderQuantity)
  const emptyDishAdjust = Number(row.emptyDishAdjust)

  // #TODO 需求量：点击加载需求量刷新数据，数据源于模型，四舍五入，保留整数，支持编辑；

  //  放大量：=放大比例*需求量，四舍五入，保留整数，不可编辑；
  const magnificationQuantity = magnificationRatio * demandQuantity
  row.magnificationQuantity = Math.round(magnificationQuantity).toString()

  // 晚上库存：所有门店当前商品今日日期的晚上库存汇总，保留2位小数，不可编辑；
  row.eveningStock = eveningStock.toFixed(2)

  // 订货量：所有门店当前商品今日日期的订货量汇总，保留2位小数，不可编辑；
  row.orderQuantity = orderQuantity.toFixed(2)

  // 空盘调整：所有门店当前商品今日日期的空盘调整汇总，保留2位小数，不可编辑；
  row.emptyDishAdjust = emptyDishAdjust.toFixed(2)

  // 预估生产量：=需求量+放大量-晚上库存+订货量，四舍五入，保留整数，不可编辑；
  const forecastProductionQuantity =
    demandQuantity + magnificationQuantity - eveningStock + orderQuantity
  row.forecastProductionQuantity = forecastProductionQuantity.toString()

  // 锅数：=预估生产量/单锅标准_整锅，保留两位小数，不可编辑；
  const potNum = forecastProductionQuantity / fullSinglePotStandard
  row.potNum = potNum.toFixed(2)

  // 整锅数量：=锅数取整，不可编辑；
  const potNumInteger = Math.round(potNum)
  row.potNumInteger = potNumInteger.toString()

  // 剩余量占比_单锅标准：=锅数-整锅数量，不可编辑；
  const fullLeftPotRatio = potNum - potNumInteger
  row.fullLeftPotRatio = fullLeftPotRatio.toFixed(2)

  // 剩余量占比_半锅标准：=(预估生产量-整锅数量*单锅标准_整锅) / 单锅标准_半锅，保留两位小数，不可编辑；
  const halfLeftPotRatio = halfSinglePotStandard
    ? (forecastProductionQuantity - potNumInteger * fullSinglePotStandard) / halfSinglePotStandard
    : 0
  row.halfLeftPotRatio = halfLeftPotRatio.toFixed(2)

  // 凑锅情况_整锅：若剩余量占比_单锅标准>=整锅凑锅系数，则取1，否则取0；再根据剩余量占比_放大量看是否+1；不可编辑；
  const fullPotSituation = fullLeftPotRatio >= detailForm.fullPotCoefficient ? 1 : 0
  row.fullPotSituation = fullPotSituation.toString()

  // 凑锅情况_半锅：若剩余量占比_半锅标准>=半锅凑锅系数，则取1，否则取0；再根据剩余量占比_放大量看是否+1；不可编辑；
  const halfPotSituation = halfLeftPotRatio >= detailForm.halfPotCoefficient ? 1 : 0
  row.halfPotSituation = halfPotSituation.toString()

  // 最终锅数：=整锅数量+凑锅情况_整锅+凑锅情况_半锅*0.5，可编辑；
  const finalPotNum = potNumInteger + fullPotSituation + halfPotSituation * 0.5
  row.finalPotNum = finalPotNum.toString()

  // 最终产量：=最终锅数*单锅标准_整锅，四舍五入，取整，可编辑；
  const finalProductionQuantity = Math.round(finalPotNum * fullSinglePotStandard)
  row.finalProductionQuantity = finalProductionQuantity.toString()

  // 最终剩余量：=预估生产量-最终产量？，如果小于0，则取0，不可编辑；
  let finalLeftQuantity = forecastProductionQuantity - finalProductionQuantity
  if (finalLeftQuantity < 0) {
    finalLeftQuantity = 0
  }
  row.finalLeftQuantity = finalLeftQuantity.toString()

  // 剩余量占比_放大量：=最终剩余量/放大量，保留两位小数，不可编辑；若剩余量占比_放大量>=放大量凑锅系数，①如果单锅标准_半锅不为空且不等于单锅标准_整锅，则凑锅情况_半锅+1;②如果单锅标准_半锅为空或者等于单锅标准_整锅，则凑锅情况_整锅+1；
  const magnificationLeftRatio = magnificationQuantity
    ? finalLeftQuantity / magnificationQuantity
    : 0
  row.magnificationLeftRatio = magnificationLeftRatio.toFixed(2)

  if (magnificationLeftRatio >= detailForm.magnificationPotCoefficient) {
    if (halfSinglePotStandard && halfSinglePotStandard !== fullSinglePotStandard) {
      row.halfPotSituation = (Number(row.halfPotSituation) + 1).toString()
    } else {
      row.fullPotSituation = (Number(row.fullPotSituation) + 1).toString()
    }
  }
}

const handleProductNameChange = (row: TableRowData, event: any) => {
  const productName = event
  const product = materialList.value.find((item) => item.label === productName)
  if (product) {
    row.productCode = product.value
    // 根据商品编码获取配置，并赋值给row，目前会带过来值有：finalProductionPotStandard、rowMaterialPotStandard、magnificationRatio
    getConfigList({ materialCode: product.value }).then((res) => {
      if (res.list.length > 0) {
        // 单锅标准_整锅：自动将生产计划单锅参数表中当前商品的成品产出单锅标准带入，支持编辑；
        row.fullSinglePotStandard = res.list[0].finalProductionPotStandard || 0
        // 单锅标准_半锅：生产计划单锅参数表中当前商品的产锅标准如果为0.5，则将其成品产出单锅标准/2带入到此处，如果不为0.5，则不带入，手动输入，支持编辑；
        if (res.list[0].productionPotStandard === 0.5) {
          row.halfSinglePotStandard = (Number(row.fullSinglePotStandard) * 0.5).toFixed(1)
        }

        // 单锅标准_原材料：自动将生产计划单锅参数表中当前商品的原材料投入单锅标准带入，支持编辑；
        row.rawMaterialPotStandard = res.list[0].rowMaterialPotStandard || 0

        // 放大比例：自动将生产计划单锅参数表中当前商品及放大比例带入；如果模型给过来的需求量中在生产计划单锅参数表中找不到该商品，也将该商品带入；不可编辑；
        row.magnificationRatio = (res.list[0].magnificationRatio || 0).toFixed(2)

        handleChangeRelatedRowData(row)
      }
    })
  }
}

watch(
  () => detailForm.productionDate,
  (newVal) => {
    if (newVal) {
      detailForm.curDate = dayjs(newVal).subtract(1, 'day').format('YYYY-MM-DD')
    } else {
      detailForm.curDate = ''
    }
  },
  { immediate: true }
)

onMounted(() => {
  // mock 基础信息
  const defaultDetail = {
    curDate: dayjs().format('YYYY-MM-DD'),
    productionDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    fullPotCoefficient: 0.6,
    halfPotCoefficient: 0.6,
    magnificationPotCoefficient: 0.5
  }
  Object.assign(detailForm, defaultDetail)
  originalDetailForm.value = JSON.parse(JSON.stringify(defaultDetail))

  // mock 表格数据副本
  originalTableData.value = JSON.parse(JSON.stringify(tableData.value))
  if (!isAdd.value) {
    getList()
  }
})
</script>

<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}

.box-card {
  width: 48%;
}

.card-header {
  font-weight: bold;
}

:deep(.el-table th) {
  text-align: center !important;
}

:deep(.el-table th .cell) {
  justify-content: center;
}

:deep(.el-table .cell) {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 32px;
}

.draggable-table {
  margin-bottom: 20px;
}

.draggable-table :deep(.blue-background-class) {
  background: #f0f9eb;
}

:deep(.yellowBg) {
  background: #fdf6ec !important;
}

/* 可编辑单元格样式 */
:deep(.editable-cell) {
  position: relative;
  cursor: pointer;
}

:deep(.editable-cell:hover) {
  background-color: #f5f7fa;
}

:deep(.editing-cell) {
  background-color: #e6f7ff;
}

:deep(.editing-input) {
  width: 100%;
  text-align: center;
  background: transparent;
  border: none;
  outline: none;
}

:deep(.inStockQuantity) {
  background: #f0f9eb !important;
}

:deep(.buleBg) {
  background: #ebf3ff !important;
}

:deep(.yellowBg) {
  background: #fdf6ec !important;
}

:deep(.warning) {
  background: var(--el-color-warning-light-5) !important;
}
</style>
