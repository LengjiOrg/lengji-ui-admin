<template>
  <section-title>基础信息 </section-title>
  <ContentWrap>
    <el-form :inline="true" class="-mb-15px demo-form-inline" label-width="120">
      <el-form-item label="今日日期:">
        <el-date-picker
          v-model="detailForm.curDate"
          type="date"
          placeholder="选择日期"
          class="w-150px!"
          :disabled="isDetail"
        />
      </el-form-item>
      <el-form-item label="领料日期:">
        <el-date-picker
          v-model="detailForm.requisitionDate"
          type="date"
          placeholder="选择日期"
          class="w-150px!"
          disabled
        />
      </el-form-item>
      <el-form-item label="生产日期:">
        <el-date-picker
          v-model="detailForm.productionDate"
          type="date"
          placeholder="选择日期"
          class="w-150px!"
          disabled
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
        v-hasPermi="['produce:producePlanReceivePlanDetail:load']"
      >
        <Icon icon="ep:connection" class="mr-5px" /> 加载需求量
      </el-button>
      <el-button
        v-if="!isDetail"
        type="primary"
        plain
        @click="handleRefresh"
        v-hasPermi="['produce:producePlanReceivePlanDetail:refresh']"
      >
        <Icon icon="ep:refresh" class="mr-5px" /> 刷新参数
      </el-button>
      <el-button
        v-if="!isDetail"
        type="primary"
        plain
        @click="handleInSertRow"
        v-hasPermi="['produce:producePlanReceivePlanDetail:insert']"
      >
        <Icon icon="ep:edit" class="mr-5px" /> 插入行
      </el-button>
      <el-button
        :loading="exportLoading"
        type="success"
        plain
        v-hasPermi="['produce:producePlanReceivePlanDetail:export']"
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
        v-hasPermi="['produce:producePlanReceivePlanDetail:save']"
      >
        保存
      </el-button>
      <el-button
        v-if="!isDetail"
        type="default"
        @click="handleCancel"
        v-hasPermi="['produce:producePlanReceivePlanDetail:cancel']"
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
                {{ Number(row.fullSinglePotStandard).toFixed(1) }}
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
                :min="0"
                :max="999999999"
                :controls="false"
              />
            </div>
            <div v-else class="editable-cell cursor-pointer">
              {{ row.demandQuantity }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="magnificationQuantity" label="放大量(kg)" width="100" />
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

        <el-table-column
          prop="requisitionPlanPot"
          label="出锅计划锅数"
          width="120"
          class-name="yellowBg"
        >
          <template #default="{ row, $index }">
            <div
              v-if="
                editingCell?.rowIndex === $index && editingCell?.columnKey === 'requisitionPlanPot'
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
              {{ row.requisitionPlanPot }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="remainPot" label="预留锅数" width="120" class-name="yellowBg">
          <template #default="{ row, $index }">
            <div
              v-if="editingCell?.rowIndex === $index && editingCell?.columnKey === 'remainPot'"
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
              {{ Number(row.remainPot).toFixed(1) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="planQuantity" label="计划产量(kg)" width="130" />
        <el-table-column prop="planRequisitionQuantity" label="计划原材料出库(kg)" width="130" />
        <el-table-column prop="description" label="备注" width="180" class-name="yellowBg">
          <template #default="{ row, $index }">
            <div
              v-if="editingCell?.rowIndex === $index && editingCell?.columnKey === 'description'"
              class="editing-cell"
            >
              <el-input
                v-model="editingValue"
                class="editing-input"
                @blur="handleEditComplete"
                @keydown="handleKeydown"
                ref="editInput"
                type="textarea"
                :rows="1"
              />
            </div>
            <div v-else class="editable-cell cursor-pointer">
              {{ row.description }}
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
              v-hasPermi="['produce:producePlanReceivePlanDetail:delete']"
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

import {
  createReceivePlan,
  getReceivePlan,
  updateReceivePlan,
  exportReceivePlanDetail
} from '@/api/produce/receivePlan/index'
import { useMessage } from '@/hooks/web/useMessage'
import download from '@/utils/download'
import { useRoute } from 'vue-router'
import { queryMaterial } from '@/api/base/material'
import router from '@/router'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { getConfigList } from '@/api/produce/parameter'

const props = defineProps<{ type?: string }>()
const isDetail = computed(() => props.type === 'detail')
const isAdd = computed(() => props.type === 'add')

// 定义表格行数据类型
interface TableRowData {
  id?: string
  productCode: string
  productName?: string
  magnificationRatio: string
  fullSinglePotStandard: string
  halfSinglePotStandard: string
  rawMaterialPotStandard: string
  demandQuantity: string
  magnificationQuantity: string
  forecastProductionQuantity: string
  potNum: string
  potNumInteger: string
  fullLeftPotRatio: string
  halfLeftPotRatio: string
  magnificationLeftRatio: string
  fullPotSituation: string
  halfPotSituation: string
  finalLeftQuantity: string
  requisitionPlanPot: string
  remainPot: string
  planQuantity: string
  planRequisitionQuantity: string
  description: string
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
  requisitionDate: '',
  fullPotCoefficient: 0,
  halfPotCoefficient: 0,
  magnificationPotCoefficient: 0,
  requisitionNo: ''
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
  message.warning('加载需求量功能还在开发中')
}

const handleRefresh = () => {
  if (tableData.value.length > 0) {
    tableData.value.forEach((row) => {
      handleChangeRelatedRowData(row, 'REFRESH')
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

    const textAreaInput = document.querySelector(
      '.editing-cell .el-textarea .el-textarea__inner'
    ) as HTMLTextAreaElement
    if (input) {
      input.focus()
      input.select()
    } else if (textAreaInput) {
      textAreaInput.focus()
      textAreaInput.select()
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
    'requisitionPlanPot',
    'remainPot',
    'description'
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

    // 更新数据，转换为字符串保存
    if (columnKey === 'description') {
      tableData.value[rowIndex][columnKey] = newValue.toString()
    } else {
      ;(tableData.value[rowIndex] as any)[columnKey] = String(newValue)
    }

    const targetRow = tableData.value[rowIndex]
    switch (columnKey) {
      case 'fullSinglePotStandard':
      case 'halfSinglePotStandard':
      case 'rawMaterialPotStandard':
      case 'demandQuantity':
        handleChangeRelatedRowData(targetRow, 'REFRESH')
        break
      case 'requisitionPlanPot':
        const fullSinglePotStandard = Number(targetRow.fullSinglePotStandard)
        const rawMaterialPotStandard = Number(targetRow.rawMaterialPotStandard)
        const halfSinglePotStandard = Number(targetRow.halfSinglePotStandard)

        // 计划产量：=出库计划锅数*单锅标准_整锅，四舍五入，取整，不可编辑；
        targetRow.planQuantity = Math.round(newValue * fullSinglePotStandard).toString()
        // 计划原材料出库：=出库计划锅数*单锅标准_原材料，四舍五入，取整，不可编辑；
        targetRow.planRequisitionQuantity = Math.round(newValue * rawMaterialPotStandard).toString()
        // 数据更新后，将单锅标准_半锅数据不为空的商品的预留锅数重新计算，为空的不需重新计算，计算逻辑为，=出库计划锅数 向上取整 - 出库计划锅数，可编辑；
        if (halfSinglePotStandard) {
          const remainPot = Math.ceil(newValue) - newValue
          targetRow.remainPot = remainPot.toFixed(1)
        }
        break
      case 'remainPot':
        // 无关联影响，不操作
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
    const res = await getReceivePlan(id)
    detailForm.curDate = res.curDate
    detailForm.productionDate = res.productionDate
    detailForm.fullPotCoefficient = res.fullPotCoefficient
    detailForm.halfPotCoefficient = res.halfPotCoefficient
    detailForm.magnificationPotCoefficient = res.magnificationPotCoefficient
    detailForm.requisitionNo = res.requisitionNo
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
  const newRow: TableRowData = {
    productCode: '',
    magnificationRatio: '0.00',
    fullSinglePotStandard: '0.0',
    halfSinglePotStandard: '0.0',
    rawMaterialPotStandard: '0',
    demandQuantity: '0',
    magnificationQuantity: '0',
    forecastProductionQuantity: '0',
    potNum: '0.00',
    potNumInteger: '0',
    fullLeftPotRatio: '0.00',
    halfLeftPotRatio: '0.00',
    magnificationLeftRatio: '0.00',
    fullPotSituation: '0',
    halfPotSituation: '0',
    finalLeftQuantity: '0',
    requisitionPlanPot: '0',
    remainPot: '0.0',
    planQuantity: '0',
    planRequisitionQuantity: '0',
    description: ''
  }
  let targetIndex = selectedRowIndex.value
  if (targetIndex === null) {
    targetIndex = tableData.value.length - 1
  }
  tableData.value.splice(targetIndex + 1, 0, newRow)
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
    const data = await exportReceivePlanDetail({ requisitionNo: detailForm.requisitionNo })
    download.excel(data, '原材料领用计划详情列表.xls')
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
  const url = isAdd.value ? createReceivePlan : updateReceivePlan
  try {
    const params = {
      id: route.query.id as string,
      productionDate: dayjs(tempDetailForm.productionDate).format('YYYY-MM-DD'),
      curDate: dayjs(tempDetailForm.curDate).format('YYYY-MM-DD'),
      requisitionDate: dayjs(tempDetailForm.requisitionDate).format('YYYY-MM-DD'),
      fullPotCoefficient: tempDetailForm.fullPotCoefficient,
      halfPotCoefficient: tempDetailForm.halfPotCoefficient,
      magnificationPotCoefficient: tempDetailForm.magnificationPotCoefficient,
      detailsList: tempTableData.map((item) => {
        return {
          id: item.id,
          productCode: item.productCode,
          magnificationRatio: Number(item.magnificationRatio),
          fullSinglePotStandard: Number(item.fullSinglePotStandard),
          halfSinglePotStandard: Number(item.halfSinglePotStandard),
          rawMaterialPotStandard: Number(item.rawMaterialPotStandard),
          demandQuantity: Number(item.demandQuantity),
          magnificationQuantity: Number(item.magnificationQuantity),
          forecastProductionQuantity: Number(item.forecastProductionQuantity),
          potNum: Number(item.potNum),
          potNumInteger: Number(item.potNumInteger),
          fullLeftPotRatio: Number(item.fullLeftPotRatio),
          halfLeftPotRatio: Number(item.halfLeftPotRatio),
          magnificationLeftRatio: Number(item.magnificationLeftRatio),
          fullPotSituation: Number(item.fullPotSituation),
          halfPotSituation: Number(item.halfPotSituation),
          finalLeftQuantity: Number(item.finalLeftQuantity),
          requisitionPlanPot: Number(item.requisitionPlanPot),
          remainPot: Number(item.remainPot),
          planQuantity: Number(item.planQuantity),
          planRequisitionQuantity: Number(item.planRequisitionQuantity),
          description: item.description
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

const handleChangeRelatedRowData = (row: TableRowData, type: 'LOAD' | 'REFRESH' = 'REFRESH') => {
  // 转换为数字进行计算
  const magnificationRatio = Number(row.magnificationRatio)
  const fullSinglePotStandard = Number(row.fullSinglePotStandard)
  const halfSinglePotStandard = Number(row.halfSinglePotStandard)
  const rawMaterialPotStandard = Number(row.rawMaterialPotStandard)
  const demandQuantity = Number(row.demandQuantity)
  const requisitionPlanPot = Number(row.requisitionPlanPot)

  // 数据更新后，将单锅标准_半锅数据不为空的商品的预留锅数重新计算，为空的不需重新计算，计算逻辑为，=出库计划锅数 向上取整 - 出库计划锅数，可编辑；
  if (type === 'REFRESH') {
    if (halfSinglePotStandard) {
      const remainPot = Math.ceil(requisitionPlanPot) - requisitionPlanPot
      row.remainPot = remainPot.toFixed(1)
    }
  }

  // #TODO 需求量：点击加载需求量刷新数据，数据源于模型，四舍五入，保留整数，支持编辑；

  //  放大量：=放大比例*需求量，四舍五入，保留整数，不可编辑；
  const magnificationQuantity = magnificationRatio * demandQuantity
  row.magnificationQuantity = Math.round(magnificationQuantity).toString()

  // 预估生产量：=需求量+放大量，不可编辑；
  const forecastProductionQuantity = demandQuantity + magnificationQuantity
  row.forecastProductionQuantity = forecastProductionQuantity.toString()

  // 锅数：=预估生产量/整锅标准，保留两位小数，不可编辑；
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

  // 出库计划锅数：=整锅数量+凑锅情况_整锅+凑锅情况_半锅*0.5，可编辑；
  const newRequisitionPlanPot = potNumInteger + fullPotSituation + halfPotSituation * 0.5
  row.requisitionPlanPot = newRequisitionPlanPot.toString()

  // 计划产量：=出库计划锅数*单锅标准_整锅，四舍五入，取整，不可编辑；
  const planQuantity = Math.round(newRequisitionPlanPot * fullSinglePotStandard)
  row.planQuantity = planQuantity.toString()

  // 最终剩余量：=预估生产量-最终产量？，如果小于0，则取0，不可编辑；
  let finalLeftQuantity = forecastProductionQuantity - planQuantity
  if (finalLeftQuantity < 0) {
    finalLeftQuantity = 0
  }
  row.finalLeftQuantity = finalLeftQuantity.toString()

  // 剩余量占比_放大量：=最终剩余量/放大量，保留两位小数，不可编辑；若剩余量占比_放大量>=放大量凑锅系数，①如果单锅标准_半锅不为空且不等于单锅标准_整锅，则凑锅情况_半锅+1;②如果单锅标准_半锅为空或者等于单锅标准_整锅，则凑锅情况_整锅+1；
  const magnificationLeftRatio = magnificationQuantity
    ? finalLeftQuantity / magnificationQuantity
    : 0
  row.magnificationLeftRatio = magnificationLeftRatio.toFixed(2)

  // if (type === 'LOAD') {
  if (magnificationLeftRatio >= detailForm.magnificationPotCoefficient) {
    if (halfSinglePotStandard && halfSinglePotStandard !== fullSinglePotStandard) {
      row.halfPotSituation = (Number(row.halfPotSituation) + 1).toString()
    } else {
      row.fullPotSituation = (Number(row.fullPotSituation) + 1).toString()
    }
  }
  // }

  // 计划原材料出库：=出库计划锅数*单锅标准_原材料，四舍五入，取整，不可编辑；
  const planRequisitionQuantity = Math.round(newRequisitionPlanPot * rawMaterialPotStandard)
  row.planRequisitionQuantity = planRequisitionQuantity.toString()
}

const handleProductNameChange = (row: TableRowData, event: any) => {
  const productName = event
  const product = materialList.value.find((item) => item.label === productName)
  if (product) {
    row.productCode = product.value
    // 根据商品编码获取配置，并赋值给row，目前会带过来值有：finalProductionPotStandard、rowMaterialPotStandard、magnificationRatio、reservedPot
    getConfigList({ materialCode: product.value }).then((res) => {
      if (res.list.length > 0) {
        // 锅标准_整锅：自动将生产计划单锅参数表中当前商品的成品产出单锅标准带入，支持编辑；
        row.fullSinglePotStandard = (res.list[0].finalProductionPotStandard || 0).toFixed(1)

        // 单锅标准_半锅：生产计划单锅参数表中当前商品的产锅标准如果为0.5，则将其成品产出单锅标准/2带入到此处，如果不为0.5，则不带入，手动输入，支持编辑；
        if (res.list[0].productionPotStandard === 0.5) {
          row.halfSinglePotStandard = (Number(row.fullSinglePotStandard) * 0.5).toFixed(1)
        }

        // 单锅标准_原材料：自动将生产计划单锅参数表中当前商品的原材料投入单锅标准带入，支持编辑；
        row.rawMaterialPotStandard = (res.list[0].rowMaterialPotStandard || 0).toString()
        // 放大比例：自动将生产计划单锅参数表中当前商品的放大比例带入，不可编辑；
        row.magnificationRatio = (res.list[0].magnificationRatio || 0).toFixed(2)

        // 预留锅数：初始化自动将生产计划单锅参数表中当前商品的预留锅数带入；数据更新后，将单锅标准_半锅数据不为空的商品的预留锅数重新计算，为空的不需重新计算，计算逻辑为，=出库计划锅数 向上取整 - 出库计划锅数，可编辑；
        row.remainPot = (res.list[0].reservedPot || 0).toFixed(1)

        handleChangeRelatedRowData(row, 'LOAD')

        // // #TODO 需求量：点击加载需求量刷新数据，数据源于模型，四舍五入，保留整数，支持编辑；

        // //  放大量：=放大比例*需求量，四舍五入，保留整数，不可编辑；
        // row.magnificationQuantity = row.magnificationRatio * row.demandQuantity

        // // 预估生产量：=需求量+放大量，不可编辑；
        // row.forecastProductionQuantity = row.demandQuantity + row.magnificationQuantity

        // // 锅数：=预估生产量/整锅标准，四舍五入，保留整数，不可编辑；
        // row.potNum = Math.round(row.forecastProductionQuantity / row.fullSinglePotStandard)

        // // 整锅数量：=锅数取整，不可编辑；
        // row.potNumInteger = Math.round(row.potNum)

        // // 剩余量占比_单锅标准：=锅数-整锅数量，不可编辑；
        // row.fullLeftPotRatio = row.potNum - row.potNumInteger

        // // 剩余量占比_半锅标准：=(预估生产量-整锅数量*单锅标准_整锅) / 单锅标准_半锅，保留两位小数，不可编辑；
        // row.halfLeftPotRatio =
        //   (row.forecastProductionQuantity - row.potNumInteger * row.fullSinglePotStandard) /
        //   row.halfSinglePotStandard

        // // 剩余量占比_放大量：=最终剩余量/放大量，保留两位小数，不可编辑；若剩余量占比_放大量>=放大量凑锅系数，①如果单锅标准_半锅不为空且不等于单锅标准_整锅，则凑锅情况_半锅+1;②如果单锅标准_半锅为空或者等于单锅标准_整锅，则凑锅情况_整锅+1；
        // row.magnificationLeftRatio = row.magnificationQuantity
        //   ? row.finalLeftQuantity / row.magnificationQuantity
        //   : 0

        // if (row.magnificationLeftRatio >= detailForm.magnificationPotCoefficient) {
        //   if (row.halfSinglePotStandard !== row.fullSinglePotStandard) {
        //     row.halfPotSituation++
        //   } else {
        //     row.fullPotSituation++
        //   }
        // }
        // // 凑锅情况_整锅：若剩余量占比_单锅标准>=整锅凑锅系数，则取1，否则取0；再根据剩余量占比_放大量看是否+1；不可编辑；
        // row.fullPotSituation = row.fullLeftPotRatio >= detailForm.fullPotCoefficient ? 1 : 0
        // // 凑锅情况_半锅：若剩余量占比_半锅标准>=半锅凑锅系数，则取1，否则取0；再根据剩余量占比_放大量看是否+1；不可编辑；
        // row.halfPotSituation = row.halfLeftPotRatio >= detailForm.halfPotCoefficient ? 1 : 0

        // // 出库计划锅数：=整锅数量+凑锅情况_整锅+凑锅情况_半锅*0.5，可编辑；
        // row.requisitionPlanPot =
        //   row.potNumInteger + row.fullPotSituation + row.halfPotSituation * 0.5

        // // 计划产量：=出库计划锅数*单锅标准_整锅，四舍五入，取整，不可编辑；
        // row.planQuantity = Math.round(row.requisitionPlanPot * row.fullSinglePotStandard)

        // // 最终剩余量：=预估生产量-最终产量？，如果小于0，则取0，不可编辑；
        // row.finalLeftQuantity = row.forecastProductionQuantity - row.planQuantity
        // if (row.finalLeftQuantity < 0) {
        //   row.finalLeftQuantity = 0
        // }
        // // 计划原材料出库：=出库计划锅数*单锅标准_原材料，四舍五入，取整，不可编辑；
        // row.planRequisitionQuantity = Math.round(
        //   row.requisitionPlanPot * row.rawMaterialPotStandard
        // )
      }
    })
  }
}

watch(
  () => detailForm.curDate,
  (newVal) => {
    if (newVal) {
      detailForm.requisitionDate = dayjs(newVal).add(1, 'day').format('YYYY-MM-DD')
      detailForm.productionDate = dayjs(newVal).add(2, 'day').format('YYYY-MM-DD')
    } else {
      detailForm.requisitionDate = ''
      detailForm.productionDate = ''
    }
  },
  { immediate: true }
)

onMounted(() => {
  // mock 基础信息
  const defaultDetail = {
    curDate: dayjs().format('YYYY-MM-DD'),
    requisitionDate: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    productionDate: dayjs().add(2, 'day').format('YYYY-MM-DD'),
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
