<template>
  <div class="table-config-container">
    <ContentWrap>
      <FilterForm
        v-model="columns"
        :items="columns"
        labelWidth="100"
        @submit="handleFilterSubmit"
        @reset="handleFilterReset"
      >
        <template #extraActions>
          <div>
            <el-button
              v-hasPermi="['system:role:create']"
              plain
              type="primary"
              @click="openForm('create')"
            >
              <Icon class="mr-5px" icon="ep:plus" /> 新建
            </el-button>
            <el-button
              v-hasPermi="['system:role:export']"
              :loading="exportLoading"
              plain
              type="success"
              @click="handleExport"
            >
              <Icon class="mr-5px" icon="ep:download" /> 导出Excel
            </el-button>
          </div>
        </template>
      </FilterForm>
    </ContentWrap>

    <ContentWrap class="table-config-content">
      <RightToolbar
        class="float-right mb-10px inline-block"
        :columns="columns"
        @update:columns="handleUpdateColumns"
      />
      <el-table
        v-loading="loading"
        :data="filteredTableData"
        border
        fit
        @sort-change="handleSortChange"
        style="width: 100%"
        class="no-wrap-table"
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        :row-class-name="tableRowClassName"
        :expand-row-keys="expandedRowKeys"
        :default-sort="{ prop: 'sort', order: 'ascending' }"
      >
        <el-table-column
          v-for="column in selectedColumns"
          :key="column.key"
          :prop="column.key"
          :label="column.label"
          :align="column.align"
          :show-overflow-tooltip="column.showOverflowTooltip"
          :formatter="column.formatter"
          :sortable="column.sortable"
          :min-width="column.minWidth"
          :width="column.width"
          :fixed="column.fixed"
          resizable
        >
          <template v-if="column.render" #default="{ row }">
            <component :is="column.render(h, { row })" />
          </template>
          <template v-else-if="column.key === 'code' || column.key === 'name'" #default="{ row }">
            <span v-html="row[column.key]" :class="{ 'highlight-row': row._highlight }"></span>
          </template>
        </el-table-column>
      </el-table>
    </ContentWrap>

    <ClassifyForm ref="classifyFormRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, h } from 'vue'
import RightToolbar from '@/components/RightToolbar/index.vue'
import FilterForm from '@/components/FilterForm/index.vue'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'
import download from '@/utils/download'
import dayjs from 'dayjs'
import {
  getClassificationList,
  deleteClassification,
  exportClassificationList
} from '@/api/baseInfo/materialProperties'
import ClassifyForm from './ClassifyForm.vue'
import { ref as vueRef } from 'vue'

const { t } = useI18n()
const message = useMessage()

// 列表数据
const loading = ref(false)
const exportLoading = ref(false)
const originalTableData = ref<RowData[]>([]) // 存储原始数据
const filteredTableData = ref<RowData[]>([]) // 存储过滤后的数据
const expandedRowKeys = ref<string[]>([])

// 查询参数
const queryParams = ref({
  code: '',
  name: ''
})

interface ContactInfo {
  contactName: string
  phone: string
  mobilePhone: string
  description: string
}

interface ListItem {
  id: number
  name: string
  code: string
  categoryName: string
  propertyName: string
  originName: string
  isActive: string
  type: string
  expirationDate: string
  memo: string
  contacts: ContactInfo[]
  description: string
  freshType: string | null
  originType: string | null
  taxPrice: number | null
  taxRate: number | null
  createBy: string
  createTime: string
  updateBy: string
  updateTime: string
}

interface RowData extends ListItem {
  contact: ContactInfo
  contactIndex: number
  contactCount: number
  children?: RowData[]
}

const tableData = ref<RowData[]>([])

// 定义表格列的类型
interface TableColumn {
  key: string
  label: string
  align: string
  minWidth: number
  slot?: string
  formatter?: (row: any, column: any, cellValue: any) => string
  width?: number
  fixed?: string
  showOverflowTooltip?: boolean
  visible: boolean
  sortable?: boolean | 'custom'
  showSearch?: boolean
  searchType?: string
  searchValue?: string
  options?: any[]
  render?: (h: any, params: any) => any
}
// 表格列定义
const columns = ref<TableColumn[]>([
  {
    key: 'code',
    label: '物料分类编码',
    align: 'center',
    minWidth: 120,
    showSearch: true,
    searchType: 'input',
    searchValue: 'code',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'name',
    label: '物料分类名称',
    align: 'center',
    minWidth: 220,
    showSearch: true,
    searchType: 'input',
    searchValue: 'name',
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },

  {
    key: 'sort',
    label: '排序',
    align: 'center',
    minWidth: 100,
    visible: true,
    sortable: 'custom',
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },

  {
    key: 'description',
    label: '备注',
    align: 'center',
    minWidth: 120,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },

  {
    key: 'creator',
    label: '创建人',
    align: 'center',
    minWidth: 120,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'createTime',
    label: '创建时间',
    align: 'center',
    minWidth: 160,
    visible: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'updater',
    label: '修改人',
    align: 'center',
    minWidth: 120,
    visible: true,
    formatter: (_row, _column, cellValue) => cellValue || '-'
  },
  {
    key: 'updateTime',
    label: '修改时间',
    align: 'center',
    minWidth: 160,
    visible: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'operation',
    label: '操作',
    align: 'center',
    minWidth: 150,
    fixed: 'right',
    visible: true,
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => handleDetail(params.row)
          },
          '详情'
        ),
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => handleEdit(params.row)
          },
          '编辑'
        ),
        h(
          ElButton,
          {
            type: 'danger',
            link: true,
            onClick: () => handleDelete(params.row)
          },
          '删除'
        )
      ]
      return h('div', baseBtns)
    }
  }
])

const selectedColumns = ref(columns.value)

const classifyFormRef = vueRef()

// 高亮显示匹配文本
const highlightText = (text: string, searchText: string) => {
  if (!searchText || !text) return text
  const regex = new RegExp(searchText, 'gi')
  return text.toString().replace(regex, (match) => `<span class="highlight">${match}</span>`)
}

// 检查行是否匹配搜索条件
const isRowMatch = (row: RowData, searchParams: { code: string; name: string }) => {
  const { code, name } = searchParams
  const codeMatch = !code || (row.code && row.code.toLowerCase().includes(code.toLowerCase()))
  const nameMatch = !name || (row.name && row.name.toLowerCase().includes(name.toLowerCase()))
  return codeMatch && nameMatch
}

// 递归处理表格数据（高亮和搜索）
const processTableData = (data: RowData[], searchParams: { code: string; name: string }): any[] => {
  const hasCode = !!searchParams.code
  const hasName = !!searchParams.name
  return data.map((row) => {
    const isMatch = isRowMatch(row, searchParams) && (hasCode || hasName)
    const newRow: any = {
      ...row,
      _highlight: isMatch,
      code: isMatch && hasCode ? highlightText(row.code, searchParams.code) : row.code,
      name: isMatch && hasName ? highlightText(row.name, searchParams.name) : row.name
    }
    if (row.children && row.children.length) {
      newRow.children = processTableData(row.children, searchParams)
    }
    return newRow
  })
}

// 递归收集所有高亮行 id
function collectMatchedIds(data: any[]): string[] {
  let ids: string[] = []
  data.forEach((row) => {
    if (row._highlight) ids.push(row.id.toString())
    if (row.children && row.children.length) {
      ids = ids.concat(collectMatchedIds(row.children))
    }
  })
  return ids
}

// 递归查找所有父节点 id
function findParentIds(data: any[], targetId: string, path: string[] = []): string[] | null {
  for (const item of data) {
    if (item.id.toString() === targetId) {
      return path
    }
    if (item.children && item.children.length) {
      const result = findParentIds(item.children, targetId, [...path, item.id.toString()])
      if (result) return result
    }
  }
  return null
}

// 获取所有需要展开的 id（包括所有匹配行的父节点）
function getAllExpandedIds(data: any[], matchedIds: string[]): string[] {
  const expandedSet = new Set<string>()
  matchedIds.forEach((id) => {
    const parentIds = findParentIds(data, id) || []
    parentIds.forEach((pid) => expandedSet.add(pid))
  })
  return Array.from(expandedSet)
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams.value
    }
    const data = await getClassificationList(params)
    originalTableData.value = data
    const processed = processTableData(data, queryParams.value)
    // 对数据进行排序（按sort字段升序）
    const sortedData = sortTableData(processed)
    filteredTableData.value = sortedData
    // 自动展开所有高亮行的父节点
    const matchedIds = collectMatchedIds(sortedData)
    expandedRowKeys.value = getAllExpandedIds(data, matchedIds)
  } finally {
    loading.value = false
  }
}

/** 搜索操作 */
const handleFilterSubmit = (formdata) => {
  queryParams.value = formdata
  const processed = processTableData(originalTableData.value, formdata)
  const sortedData = sortTableData(processed)
  filteredTableData.value = sortedData
  // 自动展开所有高亮行的父节点
  const matchedIds = collectMatchedIds(sortedData)
  expandedRowKeys.value = getAllExpandedIds(originalTableData.value, matchedIds)
}

/** 重置操作 */
const handleFilterReset = () => {
  queryParams.value = {
    code: '',
    name: ''
  }
  const sortedData = sortTableData(originalTableData.value)
  filteredTableData.value = sortedData
  expandedRowKeys.value = []
}

/** 导出操作 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    // TODO: 调用导出接口
    const data = await exportClassificationList(queryParams.value)
    download.excel(data, '物料分类列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 打开表单 */
const openForm = (type = 'create', row?) => {
  classifyFormRef.value && classifyFormRef.value.open(type, row)
}

/** 更新列显示 */
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}

/** 排序变化 */
const handleSortChange = ({ prop, order }) => {
  if (!order || prop !== 'sort') {
    // 没有排序或不是sort列时，按默认排序（sort字段升序）
    const sortedData = sortTableData(originalTableData.value)
    filteredTableData.value = sortedData
    return
  }

  // 只处理sort列的排序
  const sortData = (data: any[]) => {
    return data
      .map((row) => {
        const newRow = { ...row }
        if (row.children && row.children.length) {
          newRow.children = sortData(row.children)
        }
        return newRow
      })
      .sort((a, b) => {
        // 将sort字段转换为数字进行比较
        const sortA = a.sort !== undefined && a.sort !== null ? Number(a.sort) : Infinity
        const sortB = b.sort !== undefined && b.sort !== null ? Number(b.sort) : Infinity

        if (order === 'ascending') {
          return sortA - sortB // 升序
        } else {
          return sortB - sortA // 降序
        }
      })
  }

  const sortedData = sortData(originalTableData.value)
  filteredTableData.value = sortedData
}

/** 初始化 */
onMounted(() => {
  getList()
})

async function handleDelete(row) {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前物料分类?')
    await deleteClassification(row.id)
    message.success(t('common.delSuccess'))
    getList()
  } catch (error: any) {
    console.error(error.message)
  }
}

function handleEdit(row) {
  openForm('update', row)
}

function handleDetail(row) {
  openForm('detail', row)
}

const tableRowClassName = ({ row }) => {
  return row._highlight ? 'highlight-row' : ''
}

// 递归排序表格数据（按sort字段升序）
const sortTableData = (data: any[]): any[] => {
  return data
    .map((row) => {
      const newRow = { ...row }
      if (row.children && row.children.length) {
        newRow.children = sortTableData(row.children)
      }
      return newRow
    })
    .sort((a, b) => {
      // 将sort字段转换为数字进行比较
      const sortA = a.sort !== undefined && a.sort !== null ? Number(a.sort) : Infinity
      const sortB = b.sort !== undefined && b.sort !== null ? Number(b.sort) : Infinity
      return sortA - sortB // 升序排列，没有sort的排在最后
    })
}
</script>

<style scoped>
.table-config-container {
  padding: 10px;
}

.no-wrap-table th .cell,
.no-wrap-table td .cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap !important;
}

.no-wrap-table th .cell {
  padding: 10px 0;
  font-size: 15px;
  font-weight: 600;
  color: #333;
  background: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
}

:deep(.el-table .highlight) {
  padding: 2px;
  font-weight: bold;
  background-color: #ffd700;
  border-radius: 2px;
}

:deep(.el-table .highlight-row) {
  background-color: #fffbe6 !important;
}
</style>
