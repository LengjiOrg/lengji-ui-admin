<template>
  <ContentWrap>
    <section-title>基础信息</section-title>
    <el-form
      :model="form"
      ref="formRef"
      label-width="100px"
      :rules="rules"
      :inline="true"
      class="basic-info"
    >
      <el-form-item prop="customTime" label="制定日期：">
        <el-date-picker
          :disabled="mode === 'detail' || isPrint"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          v-model="form.customTime"
          type="date"
          placeholder="选择日期"
        />
      </el-form-item>
      <el-form-item label="备注：">
        <el-input
          :disabled="mode === 'detail' || isPrint"
          v-model="form.notes"
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>
    <div class="save-btn">
      <template v-if="isPrint">
        <el-button @click="printRouteLabel" :loading="printLoading" type="primary">
          <Icon icon="ep:printer" class="mr-5px" /> 打印线路标签</el-button
        >
        <el-button @click="printLungSliceLabel" :loading="printLoading" type="primary">
          <Icon icon="ep:printer" class="mr-5px" /> 打印肺片标签</el-button
        >
        <el-button @click="printFollowFangCar" :loading="printLoading" type="primary">
          <Icon icon="ep:printer" class="mr-5px" /> 打印跟车单(分装_方干)</el-button
        >
        <el-button @click="printFollowCar" :loading="printLoading" type="primary">
          <Icon icon="ep:printer" class="mr-5px" /> 打印跟车单(萝卜_豆角)</el-button
        >
      </template>
      <el-button v-if="mode !== 'detail' && !isPrint" @click="() => save()" type="primary"
        >保存</el-button
      >
      <el-button @click="close">取消</el-button>
    </div>
    <section-title>线路方案</section-title>
    <div>
      <ContentWrap>
        <FilterForm
          v-model="filterColumns"
          :items="filterColumns"
          labelWidth="100"
          :itemsPerRow="4"
          @submit="handleFilterSubmit"
          @reset="handleFilterReset"
        >
          <template #extraActions>
            <div>
              <el-button
                @click="handleImport"
                v-if="mode !== 'detail' && !isPrint"
                :loading="exportLoading"
                type="warning"
                plain
              >
                <Icon icon="ep:upload" />数据导入
              </el-button>
              <el-button @click="handleExportTemp" plain
                ><Icon icon="ep:download" />模板下载</el-button
              >
              <el-button @click="handleExport" type="success" plain>
                <Icon icon="ep:download" />导出Excel</el-button
              >
            </div>
          </template>
        </FilterForm>
      </ContentWrap>
      <ContentWrap class="table-config-content">
        <el-tabs v-model="activeName" class="tabs" @tab-change="handleTabChange">
          <el-tab-pane v-for="item in tabRef" :key="item.id" :label="item.name" :name="item.id">
            <div class="operate-btns">
              <el-button type="primary" v-if="mode !== 'detail' && !isPrint" @click="openStore"
                >插入记录</el-button
              >
              <el-button v-if="mode !== 'detail' && !isPrint" @click="deleteSelection"
                >删除</el-button
              >
            </div>

            <CustomTable
              :ref="(el) => setTableRef(el, item.id)"
              @select-route="handleSelectRoute"
              @select-car="handleCarClick"
              @delete-row="handleDeleteRow"
              @update-row="handleUpdateRow"
              :lineOptions="lineOptions"
              :type="mode"
              :activeKey="activeName"
              :data="currentTableData"
              :isNoonDelivery="isNoonDelivery"
              :isPrintView="isPrint"
            />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
    </div>
    <ChooseStore ref="chooseStoreRef" @select-stroe="handleSelectStore" />
    <UploadFile @success="uploadSuccess" ref="uploadFileRef" />
    <el-dialog align-center title="系统提示" v-model="confirmDialogVisible" width="26%">
      <div class="dialog-tip">
        <Icon
          icon="ep:warning-filled"
          style="font-size: unset"
          :size="22"
          class="self-icon el-message-box-icon--warning el-message-box__status"
        />
        当前存在未保存的数据，是否保存后再导出？</div
      >
      <div>如取消保存并导出，则导出保存前的数据。</div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="confirmDialogVisible = false">取 消</el-button>
          <el-button type="warning" @click="handleCancelSaveAndExport">取消保存并导出</el-button>
          <el-button type="primary" @click="handleSaveAndExport">保存并导出</el-button>
        </div>
      </template>
    </el-dialog>
  </ContentWrap>
</template>

<script setup lang="ts">
import {
  reactive,
  h,
  getCurrentInstance,
  ref,
  computed,
  onMounted,
  nextTick,
  unref,
  defineProps
} from 'vue'
import { v4 as uuidv4 } from 'uuid'
import { DeliveryPlanApi } from '@/api/delivery'
import { useRoute, useRouter } from 'vue-router'
import download from '@/utils/download'
import { queryDictData } from '@/api/purchase'
import { useTagsViewStore } from '@/store/modules/tagsView'
import CustomTable from '../CustomTable/index.vue'
import ChooseStore from '../ChooseStore/index.vue'
import UploadFile from '../UploadFile/index.vue'
import dayjs from 'dayjs'
import { usePrint } from '@/hooks/web/usePrint'
// ================== 类型定义 ===================
interface TableRow {
  id: string
  indexNum?: number
  storeCode?: string
  storeName?: string
  departSort?: string | number
  logisticsVehicleInfo?: string
  branchLine?: string | number
  deliveryNo?: string | number
  remarks?: string
  luoNum?: string | number
  douNum?: string | number
  radishLabel?: boolean
  greenBeanLabel?: boolean
  earlyLabel?: boolean
  [key: string]: any
}

interface TabRefItem {
  id: string
  name: string
}
// const { closeCurrent } = useTabs()
const message = useMessage() // 消息弹窗
const router = useRouter()
const route = useRoute()
const formRef = ref()
const props = defineProps({
  type: {
    type: String,
    default: ''
  }
})
const detailId = ref(route.query.id)
const instance = getCurrentInstance()
const close = () => {
  const route = router.currentRoute.value
  const tagsViewStore = useTagsViewStore()
  tagsViewStore.delView(route)
  router.back()
}
const mode = computed(() => props.type)
const isPrint = computed(() => mode.value === 'print')
const tableRefs = ref<Record<string, InstanceType<typeof CustomTable>>>({})
const rules = reactive({
  customTime: [{ required: true, message: '请选择制定日期', trigger: 'change' }]
})
const filterColumns = [
  {
    key: 'storeCode',
    label: '门店编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeCode'
  },
  {
    key: 'storeName',
    label: '店名',
    showSearch: true,
    searchType: 'input',
    searchValue: 'storeName'
  },
  {
    key: 'departSort',
    label: '发车序号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'departSort'
  },
  {
    key: 'logisticsVehicleInfo',
    label: '物流车信息',
    showSearch: true,
    searchType: 'input',
    searchValue: 'logisticsVehicleInfo'
  },
  {
    key: 'branchLine',
    label: '分拣线路',
    showSearch: true,
    searchType: 'input',
    searchValue: 'branchLine'
  },
  {
    key: 'deliveryNo',
    label: '配送序号',
    showSearch: true,
    searchType: 'input',
    searchValue: 'deliveryNo'
  }
]
const setTableRef = (el, id) => {
  if (el) {
    tableRefs.value[id] = el
  }
}
const uploadFileRef = ref()
const handleImport = () => {
  uploadFileRef.value.open()
}
const getRowKey = (row) => {
  return row.id
}
const tabRef = ref<TabRefItem[]>([
  { id: '1', name: '【晨配】线路' },
  { id: '2', name: '【早配】线路' },
  { id: '3', name: '【午配】线路' },
  { id: '4', name: '【九点配】线路' }
])
const activeName = ref<string>('1')

const isNoonDelivery = computed(() => {
  return activeName.value === '3'
})

const handleTabChange = (tabName: string) => {
  // 处理标签页切换逻辑
  activeName.value = tabName
  if (isPrint.value) {
    nextTick(() => {
      tableRefs.value[activeName.value].checkAllSelection()
    })
  }
}

const form = reactive({
  customTime: '',
  notes: ''
})
const exportLoading = ref(false) // 导出的加载中
const queryParams = ref({})
const chooseStoreRef = ref()
const openStore = () => {
  const selectedRowItems = selectedRows.value || []
  if (selectedRowItems.length > 1) {
    message.error('插入记录只能选择一个方案后进行插入')
    return
  }
  if (chooseStoreRef.value) {
    chooseStoreRef.value.openDialog()
  }
}
const tableData = ref<Record<string, TableRow[]>>({
  '1': [],
  '2': [],
  '3': [],
  '4': []
})
const currentTableData = computed<TableRow[]>(() => {
  const newData = tableData.value[activeName.value] || []
  newData.forEach((item, index) => {
    item.indexNum = index + 1
  })
  return newData || []
})
const selectedRows = ref<TableRow[]>([])

const handleDeleteRow = (newData, item) => {
  const currentTabId = activeName.value
  tableData.value[activeName.value] = newData
  // 更新原始数据（保持一致）
  originalTableData[currentTabId] = originalTableData[currentTabId].filter(
    (row) => row.id != item.id
  )
  // originalTableData[currentTabId] = [...newData]
  // 清空选中状态
  selectedRows.value = []
}
const handleUpdateRow = (updatedRow) => {
  const currentTabId = activeName.value

  // 同步更新 originalTableData
  const newOriginalData = [...originalTableData[currentTabId]]
  const originIndex = newOriginalData.findIndex((item) => item.id === updatedRow.id)
  if (originIndex > -1) {
    newOriginalData[originIndex] = { ...updatedRow }
    originalTableData[currentTabId] = newOriginalData
  }
}
const handleSelectRoute = (data) => {
  selectedRows.value = data
}
// 添加唯一 ID
const addUniqueId = (list) => {
  return (
    list?.map((item) => ({
      ...item,
      id: uuidv4()
    })) || []
  )
}
// 列表数据回显
const fillData = (data) => {
  const { earlySaveList, morningSaveList, nineSaveList, noonSaveList } = data
  const uniqMon = addUniqueId(morningSaveList)
  const uniqEarly = addUniqueId(earlySaveList)
  const uniqNoon = addUniqueId(noonSaveList)
  const uniqNine = addUniqueId(nineSaveList)
  tableData.value = {
    '1': uniqMon,
    '2': uniqEarly,
    '3': uniqNoon,
    '4': uniqNine
  }
  // 保存原始数据副本
  originalTableData['1'] = [...uniqMon]
  originalTableData['2'] = [...uniqEarly]
  originalTableData['3'] = [...uniqNoon]
  originalTableData['4'] = [...uniqNine]
}
// 导入成功解析
const uploadSuccess = (data) => {
  fillData(data)
}
// 选择物流车
const handleCarClick = () => {}
const handleInsertRow = (data) => {
  const currentTabId = activeName.value
  const newData = [...currentTableData.value]
  const newOriginalData = [...originalTableData[currentTabId]]

  const selectedRowItems = selectedRows.value || []
  const selectedRow = selectedRowItems[0]
  const index = selectedRow
    ? newData.findIndex((row) => row.id === selectedRow.id)
    : newData?.length - 1
  const IdData = addUniqueId(data)
  newData.splice(index + 1, 0, ...IdData)
  newOriginalData.splice(index + 1, 0, ...IdData)

  tableData.value[activeName.value] = newData
  originalTableData[currentTabId] = newOriginalData
}
const handleSelectStore = (store) => {
  handleInsertRow(store)
}
const clearSelection = () => {
  selectedRows.value = []

  // 可选：调用子组件的方法清除 Element Plus 表格的选中样式
  const tableInstance = tableRefs.value[activeName.value]
  if (tableInstance && typeof tableInstance.clearSelection === 'function') {
    tableInstance.clearSelection()
  }
}
const deleteSelection = async () => {
  const selectedRowItems = selectedRows.value || []

  if (selectedRowItems.length === 0) {
    message.warning('请先选择要删除的行')
    return
  }
  // 删除的二次确认
  await message.delConfirm(`确定删除当前数据？`)
  const currentTabId = activeName.value
  // 获取当前 Tab 数据副本
  const newData = [...currentTableData.value]
  const newOriginalData = [...originalTableData[currentTabId]]

  // 删除选中的行
  const idsToDelete = selectedRowItems.map((row) => row.id)
  const filteredData = newData.filter((row) => !idsToDelete.includes(row.id))
  const filteredOriginalData = newOriginalData.filter((row) => !idsToDelete.includes(row.id))

  // 更新当前 Tab 的数据
  tableData.value[activeName.value] = filteredData
  originalTableData[currentTabId] = filteredOriginalData

  // 清空选中状态
  selectedRows.value = []
  clearSelection()
}
// 获取详情信息
const getDetail = async () => {
  try {
    const res = await DeliveryPlanApi.getDeliveryPlanDetailPage({
      ...queryParams.value,
      deliveryPlanId: detailId.value
    })
    Object.assign(form, {
      customTime: res.customTime,
      notes: res.notes
    })
    // 表单回填
    fillData(res)
    if (isPrint.value) {
      nextTick(() => {
        tableRefs.value[activeName.value].checkAllSelection()
      })
    }
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}
const originalTableData = reactive<Record<string, TableRow[]>>({
  '1': [],
  '2': [],
  '3': [],
  '4': []
})
const handleFilterReset = (formData) => {
  queryParams.value = formData
  // getDetail()
  // 恢复所有 Tab 的原始数据
  Object.keys(originalTableData).forEach((tabId) => {
    tableData.value[tabId] = [...originalTableData[tabId]]
  })
}

// 筛选提交
const handleFilterSubmit = (formData) => {
  queryParams.value = formData

  // 遍历所有 Tab
  Object.keys(originalTableData).forEach((tabId) => {
    const originalData = originalTableData[tabId] || []

    const filteredData = originalData.filter((item) => {
      item.branchLine = item.branchLine ? String(item.branchLine) : ''
      item.deliveryNo = item.deliveryNo ? String(item.deliveryNo) : ''
      item.departSort = item.departSort ? String(item.departSort) : ''
      return (
        (!formData.storeCode || item.storeCode?.includes(formData.storeCode)) &&
        (!formData.storeName || item.storeName?.includes(formData.storeName)) &&
        (!formData.departSort || item.departSort == formData.departSort) &&
        (!formData.logisticsVehicleInfo ||
          item.logisticsVehicleInfo?.includes(formData.logisticsVehicleInfo)) &&
        (!formData.branchLine || item.branchLine?.includes(String(formData.branchLine))) &&
        (!formData.deliveryNo || item.deliveryNo?.includes(formData.deliveryNo))
      )
    })

    // 更新 tableData 中对应 Tab 的数据
    tableData.value[tabId] = filteredData
  })
}
const exportData = async () => {
  // 发起导出
  exportLoading.value = true
  const data = await DeliveryPlanApi.exportPlanDetailList({
    ...queryParams.value,
    deliveryPlanId: detailId.value
  })
  download.excel(data, '线路方案列表.xls')
  exportLoading.value = false
}
const confirmDialogVisible = ref(false)

// 点击【取消保存并导出】
const handleCancelSaveAndExport = () => {
  if (!detailId.value) {
    message.error('当前暂无数据导出')
    return
  }
  // 直接导出，无需保存
  exportData()
  confirmDialogVisible.value = false
}

// 点击【保存并导出】
const handleSaveAndExport = async () => {
  confirmDialogVisible.value = false
  try {
    // 这里调用保存接口
    const saveSuccess = await save('noClose')
    if (saveSuccess) {
      // 如果是复制，则更新路由参数
      if (props.type == 'add' && saveSuccess) {
        detailId.value = saveSuccess as string
        editFlag.value = true
      }
      exportData()
    }
  } catch (error) {
    message.error('失败')
  }
}
/** 导出按钮操作 */
const handleExport = async () => {
  confirmDialogVisible.value = true
  // if (props.type === 'detail') {
  //   await message.exportConfirm()
  //   exportData()
  // } else {
  //   try {
  //     // 导出的二次确认
  //     await message.exportConfirm('当前存在未保存的数据，是否保存后再导出？')
  //     try {
  //       const saveSuccess = await save('noClose')
  //       if (saveSuccess) {
  //         exportData()
  //       }
  //     } catch {

  //     }

  //   } catch {
  //     exportData()
  //   } finally {

  //   }
  // }
}
const handleExportTemp = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm('是否确认下载模板？')
    // 发起导出
    exportLoading.value = true
    const data = await DeliveryPlanApi.exportPlanDetailTemp({
      ...queryParams.value
    })
    download.excel(data, '线路方案模板.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
const validateTableData = () => {
  const tabNames = ['1', '2', '3', '4'] // 对应晨配、早配、午配、九点配
  // 1. errorList类型声明
  const errorList: Array<{
    tabName: string
    index: number
    errors: string[]
    code: string | undefined
  }> = []

  for (const tabId of tabNames) {
    const data = (originalTableData[tabId] || []) as TableRow[]
    const storeCodeSet = new Set<string>()

    for (let i = 0; i < data.length; i++) {
      const row = data[i]

      const errors: string[] = []

      if (!row.storeCode && !row.code) {
        errors.push('门店编码不能为空')
      } else {
        const storeCode = row.storeCode || row.code
        if (storeCodeSet.has(storeCode)) {
          errors.push(`门店编码重复`)
        } else {
          storeCodeSet.add(storeCode)
        }
      }

      if (!row.departSort && !row.num) {
        errors.push(`发车序号不能为空`)
      }

      if (!row.branchLine && !row.spec) {
        errors.push('分拣线路不能为空')
      }

      if (!row.deliveryNo && !row.origin) {
        errors.push('配送序号不能为空')
      }

      if (errors.length > 0) {
        const tabName = tabRef.value.find((t) => t.id === tabId)?.name || ''
        errorList.push({
          tabName,
          index: i + 1,
          errors,
          code: row.storeCode
        })
      }
    }
  }

  if (errorList.length > 0) {
    let errorMessage = ''
    errorList.forEach(({ tabName, index, errors, code }) => {
      // errorMessage += `【${tabName}】第 ${index} 行：\n`
      // errorMessage += `${code}门店编码`
      errorMessage +=
        errors.map((e, index) => ` ${index == 0 ? code : '- '}${e}`).join('\n') + '\n\n<br />'
    })
    ElMessage({
      dangerouslyUseHTMLString: true,
      message: errorMessage,
      type: 'error',
      duration: 5000
    })
    return false
  }

  return true
}
const formatData = (data: TableRow[], type: string) => {
  if (!data || !data.length) return []
  return data.map((item) => {
    return {
      type,
      storeCode: item.storeCode,
      storeName: item.storeName,
      departSort: item.departSort,
      logisticsVehicleInfo: item.logisticsVehicleInfo,
      branchLine: item.branchLine,
      deliveryNo: item.deliveryNo
    }
  })
}
const editFlag = ref(props.type === 'edit')
const save = async (noClose?: string) => {
  return new Promise(async (resolve, reject) => {
    try {
      // 表单校验
      formRef.value.validate(async (valid: boolean) => {
        if (valid) {
          if (!validateTableData()) return

          const morningSaveList = formatData(originalTableData['1'], '1')
          const earlySaveList = formatData(originalTableData['2'], '2')
          const noonSaveList = formatData(originalTableData['3'], '3')
          const nineSaveList = formatData(originalTableData['4'], '4')
          // const deliveryPlanId = props.type === 'edit' ? detailId.value : undefined
          const deliveryPlanId = editFlag.value ? detailId.value : undefined
          const params = {
            deliveryPlanId,
            customTime: form.customTime,
            notes: form.notes,
            morningSaveList,
            earlySaveList,
            noonSaveList,
            nineSaveList
          }
          console.log('params', params)

          const res = await DeliveryPlanApi.createOrUpdate(params)
          console.log('导入数据', res)

          if (res) {
            message.success('保存成功')
            resolve(res)
            noClose != 'noClose' && close()
          } else {
            message.error('保存失败: ' + res.message)
            resolve(false)
          }
        } else {
          message.error('请选择制定日期')
          resolve(false)
        }
      })
    } catch (error) {
      resolve(false)
    }
  })
}
const lineOptions = ref([])
const queryLineData = async () => {
  try {
    const res = await queryDictData({
      dictType: 'delivery_plan_branch_line',
      pageNo: 1,
      pageSize: 100,
      pageFlag: false
    })

    if (res) {
      lineOptions.value = res.list
    }
  } catch (error) {
    console.error('获取列表失败:', error)
  }
}

const { getTemplate, printWithData, printLoading } = usePrint()

// 打印路线标签
const printRouteLabel = async () => {
  const selectedRows = tableRefs.value[activeName.value].getSelectedRows()
  let tempArr = unref(selectedRows) as TableRow[]

  // 早配、午配要检验是否有打印标签
  if (!isNoonDelivery.value) {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.earlyLabel)
  } else {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.noonLabel)
  }
  if (tempArr.length === 0) {
    message.warning('请先选择要打印的数据，且打印设置不能为否')
    return
  }

  // 倒序打印，先按分拣线路倒序排列，再按配送序号倒序排列
  const sortedArr = tempArr.sort((a, b) => {
    const aBranchLine = String(a.branchLine || '')
    const bBranchLine = String(b.branchLine || '')
    const aDeliveryNo = String(a.deliveryNo || '')
    const bDeliveryNo = String(b.deliveryNo || '')
    if (aBranchLine !== bBranchLine) {
      return bBranchLine.localeCompare(aBranchLine)
    }
    return bDeliveryNo.localeCompare(aDeliveryNo)
  })
  printLoading.value = true
  try {
    const templateHtml = await getTemplate('/printTemplate/route-template.html')

    // 使用自定义数据或生成默认数据
    const multiPageData = sortedArr.map((item) => {
      const placeName = (item.storeName || '').slice(0, -1).slice(0, 3)
      const fontSize = placeName.length <= 2 ? '90px' : '72px'
      return {
        departSort: item.departSort,
        placeName: placeName,
        deliveryNo: item.deliveryNo,
        date: dayjs().add(1, 'day').format('YYYY年MM月DD日'),
        fontSize: fontSize
      }
    })
    printWithData(templateHtml, multiPageData, message)
  } catch (error) {
    message.error('打印失败，请重试')
  } finally {
    printLoading.value = false
  }
}

// 打印肺片标签
const printLungSliceLabel = async () => {
  const selectedRows = tableRefs.value[activeName.value].getSelectedRows()
  let tempArr = unref(selectedRows) as TableRow[]

  // 早配、午配要检验是否有打印标签
  if (!isNoonDelivery.value) {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.earlyLabel)
  } else {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.noonLabel)
  }
  if (tempArr.length === 0) {
    message.warning('请先选择要打印的数据，且打印设置不能为否')
    return
  }

  // 标签打印顺序按照发车序号倒序分组后，先按分组内最小的分拣线路筛选保留该范围内最小的配送序号

  // 1. 按 departSort（发车序号）分组
  // 2. group类型断言
  const groupedByDepartSort: Record<string, TableRow[]> = {}
  tempArr.forEach((item: TableRow) => {
    const departSort = String(item.departSort)
    if (!groupedByDepartSort[departSort]) {
      groupedByDepartSort[departSort] = []
    }
    groupedByDepartSort[departSort].push(item)
  })

  // 2. 对每个分组，找到分拣线路（branchLine）最小的项
  let uniqueArr: TableRow[] = []
  Object.values(groupedByDepartSort).forEach((group) => {
    const groupArr = group as TableRow[]
    // 找到分拣线路最小值
    let minBranchLine = groupArr.reduce(
      (min, item) => {
        const branchLine = String(item.branchLine || '')
        return min === null || branchLine.localeCompare(min) < 0 ? branchLine : min
      },
      null as string | null
    )
    // 过滤出分拣线路等于最小值的项
    const minBranchLineItems = groupArr.filter(
      (item) => String(item.branchLine || '') === minBranchLine
    )
    // 在这些项中，找到配送序号（deliveryNo）最小的项
    let minDeliveryNo = minBranchLineItems.reduce(
      (min, item) => {
        const deliveryNo = String(item.deliveryNo || '')
        return min === null || deliveryNo.localeCompare(min) < 0 ? deliveryNo : min
      },
      null as string | null
    )
    // 只保留该项
    const finalItem = minBranchLineItems.find(
      (item) => String(item.deliveryNo || '') === minDeliveryNo
    )
    if (finalItem) {
      uniqueArr.push(finalItem)
    }
  })
  uniqueArr.sort((a, b) => Number(b.departSort) - Number(a.departSort))
  printLoading.value = true
  try {
    const templateHtml = await getTemplate('/printTemplate/lung-template.html')

    // 使用自定义数据或生成默认数据
    const multiPageData = uniqueArr.map((item: TableRow) => {
      const placeName = (item.storeName || '').slice(0, -1).slice(0, 3)
      const fontSize = placeName.length <= 2 ? '100px' : '72px'
      return {
        departSort: item.departSort,
        placeName: placeName,
        date: dayjs().add(1, 'day').format('YYYY年MM月DD日'),
        fontSize: fontSize
      }
    })
    printWithData(templateHtml, multiPageData, message)
  } catch (error) {
    message.error('打印失败，请重试')
  } finally {
    printLoading.value = false
  }
}

// 打印方干跟车单
const printFollowFangCar = async () => {
  const selectedRows = tableRefs.value[activeName.value].getSelectedRows()
  let tempArr = unref(selectedRows) as TableRow[]
  if (tempArr.length === 0) {
    message.warning('请先选择要打印的数据')
    return
  }

  // 早配、午配要检验是否有打印标签
  if (!isNoonDelivery.value) {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.earlyLabel)
  } else {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.noonLabel)
  }
  if (tempArr.length === 0) {
    message.warning('请先选择要打印的数据，且打印设置不能为否')
    return
  }

  printLoading.value = true
  try {
    const templateHtml = await getTemplate('/printTemplate/follwCar-fang-template.html')
    // 准备跟车单数据
    // 整体按发车序号依次顺序打印， 发车序号相同的为一页，
    // 每页打印的门店，按照分拣线路倒序排列，再按配送序号倒序排列
    const groupedByDepartSort: Record<string, TableRow[]> = {}
    tempArr.forEach((item) => {
      const departSort = item.departSort || ''
      if (!groupedByDepartSort[departSort]) {
        groupedByDepartSort[departSort] = []
      }
      groupedByDepartSort[departSort].push(item)
    })
    const followCarData: any[] = []
    Object.values(groupedByDepartSort).forEach((group: TableRow[]) => {
      // 按照分拣线路倒序排列，再按配送序号倒序排列
      const sortedGroup = group.slice().sort((a: TableRow, b: TableRow) => {
        // 分拣线路倒序
        if (a.branchLine !== b.branchLine) {
          return String(b.branchLine).localeCompare(String(a.branchLine))
        }
        // 配送序号倒序
        return String(b.deliveryNo).localeCompare(String(a.deliveryNo))
      })
      followCarData.push({
        deliverName:
          activeName.value === '1'
            ? '晨配'
            : activeName.value === '2'
              ? '早配'
              : activeName.value === '3'
                ? '午配'
                : '九点配',
        no: activeName.value,
        // 日期，每日21点以后，将当前自然日期+1
        date: dayjs().isAfter(dayjs('21:00'))
          ? dayjs().add(1, 'day').format('YYYY年MM月DD日')
          : dayjs().format('YYYY年MM月DD日'),
        carNo: '', // 车号
        productionSignature: '', // 生产签名
        driverSignature: '', // 司机签名
        stores: sortedGroup.map((item: TableRow) => ({
          // 店名只保留5位数
          storeName: item.storeName?.slice(0, 5),
          fangNum: item.fangLabel ? '1' : '',
          storeSignature: '',
          remarks: ''
        })),
        storeNum: sortedGroup.length,
        totalFangNum: sortedGroup.reduce(
          (sum: number, item: TableRow) => sum + (parseInt(item.fangNum as string) || 0),
          0
        )
      })
    })
    printWithData(templateHtml, followCarData)
  } catch (error) {
    message.error('打印失败，请重试')
  } finally {
    printLoading.value = false
  }
}

// 打印萝卜_豆角跟车单
const printFollowCar = async () => {
  const selectedRows = tableRefs.value[activeName.value].getSelectedRows()
  let tempArr = unref(selectedRows) as TableRow[]
  if (tempArr.length === 0) {
    message.warning('请先选择要打印的数据')
    return
  }
  if (!isNoonDelivery.value) {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.earlyLabel)
  } else {
    tempArr = (tempArr as TableRow[]).filter((item: TableRow) => item.noonLabel)
  }
  if (tempArr.length === 0) {
    message.warning('请先选择要打印的数据，且打印设置不能为否')
    return
  }
  printLoading.value = true
  try {
    const templateHtml = await getTemplate('/printTemplate/follwCar-template.html')
    // 准备跟车单数据
    // 整体按发车序号依次顺序打印， 发车序号相同的为一页，
    // 每页打印的门店，按照分拣线路倒序排列，再按配送序号倒序排列
    const groupedByDepartSort: Record<string, TableRow[]> = {}
    tempArr.forEach((item) => {
      const departSort = item.departSort || ''
      if (!groupedByDepartSort[departSort]) {
        groupedByDepartSort[departSort] = []
      }
      groupedByDepartSort[departSort].push(item)
    })
    const followCarData: any[] = []
    Object.values(groupedByDepartSort).forEach((group: TableRow[]) => {
      const sortedGroup = group.slice().sort((a: TableRow, b: TableRow) => {
        if (a.branchLine !== b.branchLine) {
          return String(b.branchLine).localeCompare(String(a.branchLine))
        }
        return String(b.deliveryNo).localeCompare(String(a.deliveryNo))
      })
      followCarData.push({
        deliverName:
          activeName.value === '1'
            ? '晨配'
            : activeName.value === '2'
              ? '早配'
              : activeName.value === '3'
                ? '午配'
                : '九点配',
        no: activeName.value,
        // 日期，每日21点以后，将当前自然日期+1
        date: dayjs().isAfter(dayjs('21:00'))
          ? dayjs().add(1, 'day').format('YYYY年MM月DD日')
          : dayjs().format('YYYY年MM月DD日'),
        carNo: '',
        productionSignature: '',
        driverSignature: '',
        stores: sortedGroup.map((item: TableRow) => ({
          // 店名只保留5位数
          storeName: item.storeName?.slice(0, 5),
          luoNum: item.radishLabel ? '1' : '',
          douNum: item.greenBeanLabel ? '1' : '',
          storeSignature: '',
          remarks: ''
        })),
        storeNum: sortedGroup.length,
        totalLuoNum: sortedGroup.reduce(
          (sum: number, item: TableRow) => sum + (parseInt(item.luoNum as string) || 0),
          0
        ),
        totalDouNum: sortedGroup.reduce(
          (sum: number, item: TableRow) => sum + (parseInt(item.douNum as string) || 0),
          0
        )
      })
    })
    printWithData(templateHtml, followCarData)
  } catch (error) {
    message.error('打印失败，请重试')
  } finally {
    printLoading.value = false
  }
}

onMounted(async () => {
  queryLineData()
  if (
    props.type === 'edit' ||
    props.type === 'detail' ||
    isPrint.value ||
    (props.type === 'add' && detailId.value)
  ) {
    getDetail()
  }
})
</script>

<style scoped>
.operate-btns {
  min-height: 25px;
  margin-bottom: 10px;
}

.save-btn {
  position: fixed;
  top: 130px;
  right: 33px;
  z-index: 99;
}

.dialog-tip {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}

.self-icon {
  margin-right: 10px;
}
</style>
