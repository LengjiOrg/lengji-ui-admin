<template>
  <ContentWrap>
    <FilterForm
      v-model="columns"
      :items="columns"
      :labelWidth="130"
      :itemsPerRow="4"
      @submit="handleFilterSubmit"
      @reset="handleFilterReset"
    >
      <template #extraActions>
        <div>
          <el-button v-hasPermi="['base:scale:add']" type="primary" plain @click="openForm('create')">
            <Icon icon="ep:plus" class="mr-5px" /> 新建
          </el-button>
          <el-button v-hasPermi="['base:scale:export']" :loading="exportLoading" type="success" plain @click="handleExport">
            <Icon icon="ep:download" class="mr-5px" /> 导出Excel
          </el-button>
        </div>
      </template>
    </FilterForm>
  </ContentWrap>
  <!-- 列表 -->
  <ContentWrap class="table-config-content">
    <RightToolbar
      storage-key="purchaseOrderColumnSetting"
      class="config-btn"
      :columns="columns"
      @update:columns="handleUpdateColumns"
    />
    <el-table
      :default-sort="{ prop: 'date', order: 'descending' }"
      :data="list"
      height="550"
      border
      ref="tableRef"
      class="draggable-table"
      style="width: 100%"
      :row-key="getRowKey"
      v-loading="loading"
      :span-method="spanMethod"
      @sort-change="handleSortChange"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        v-for="col in selectedColumns"
        :key="col.key"
        :prop="col.key"
        :label="col.label"
        :width="col.width"
        :fixed="col.fixed"
        :edit="edit"
        :sortable="col.sortable"
        :formatter="formatter"
        align="center"
      >
        <template #default="{ row }" v-if="col.render">
          <component :is="() => col.render(h, { row })" />
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <ScaleForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts" name="Scale">
import { ref, computed, h, watchEffect } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { sortByField } from '@/utils/common'
import {
  queryDictData,
} from '@/api/purchase'
import { checkPermi } from "@/utils/permission"; // 权限判断函数
import { queryScale, exportScale, delScale } from '@/api/base/scale'
import ScaleForm from './ScaleForm/index.vue'
import { object } from 'vue-types'

/** 基础仓库信息 列表 */
defineOptions({ name: 'Scale' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
// 原始列定义
const columns = ref([
  {
    key: 'scaleCode',
    label: '秤编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'scaleCode',
  },
   {
    key: 'description',
    label: '位置信息',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'description',
  },
  {
    key: 'warehouseNo',
    label: '仓库编码',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseNo',
  },
   {
    key: 'warehouseName',
    label: '仓库名称',
    showSearch: true,
    searchType: 'input',
    searchValue: 'warehouseName',
  },
  {
    key: 'creator',
    label: '创建人',
  },
  {
    key: 'createTime',
    label: '创建时间',
    sortable: true,
  },
  {
    key: 'updater',
    label: '修改人',
  },
  {
    key: 'updateTime',
    label: '修改时间',
    sortable: true,
  },
   {
    key: 'operation',
    label: '操作',
    fixed: 'right',
    width: 180,
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => openForm('detail', params.row.id)
          },
          '详情'
        ),
      ]
      const removeBtn = checkPermi(['base:scale:delete']) && h(
        ElButton,
        {
          type: 'danger',
          link: true,
          onClick: () => handleDelete(params.row.id)
        },
        '删除' // 待确认状态可以删
      )
      let otherBtns = checkPermi(['base:scale:edit']) && h(
        ElButton,
        {
          type: 'primary',
          link: true,
          onClick: () => openForm('edit', params.row.id)
        },
        '编辑'
      )
      return h('div', [...baseBtns, otherBtns, removeBtn])
    }
  },
])
const selectedColumns = ref(columns.value)
const spanMap = ref({})
// 预处理：计算每个 id 出现的次数和起始位置
const computeSpanMap = (data) => {
  const map = {}
  let pos = 0
  data.forEach((row, index) => {
    const key = row.id
    if (!map[key]) {
      map[key] = { start: index, count: 0 }
    }
    map[key].count++
  })
  return map
}
const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
  const operationColIndex = selectedColumns.value.findIndex((col) => col.key === 'operation') // 找到操作列的索引
  // 合并采购订单号、采购日期、订单类型、订单结算方式、供应商、订单状态、审核状态列，通过key找对应的列索引
  const keyArr = [
    'scaleCode',
    'description',
    'creator',
    'createTime',
    'updater',
    'updateTime',
  ]
  // 找到操作列的索引
  const getMergeColumnIndexes = () => {
    return selectedColumns.value
      .map((col, index) => (keyArr.includes(col.key) ? index : -1))
      .filter((index) => index !== -1)
  }
  if (getMergeColumnIndexes().includes(columnIndex) || columnIndex === operationColIndex) {    
    const key = row.id
    const spanInfo = spanMap.value[key]
    
    if (spanInfo && rowIndex === spanInfo.start) {
      return { rowspan: spanInfo.count, colspan: 1 }
    } else {
      return { rowspan: 0, colspan: 0 }
    }
  }
}
const loading = ref(true) // 列表的加载中
const list = ref([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseNo: undefined,
  name: undefined,
  description: undefined,
  warehouseType: undefined,
  createTime: [],
  version: undefined,
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await queryScale(queryParams)
    list.value = data.list
    total.value = data.total
    spanMap.value = computeSpanMap(list.value)
  } finally {
    loading.value = false
  }
}
const customSort = (a, b, sortType) => {
  const valA = a[sortType]
  const valB = b[sortType]

  // 处理数字
  if (!isNaN(valA) && !isNaN(valB)) {
    return Number(valA) - Number(valB)
  }

  // 处理字符串（按字母顺序）
  if (typeof valA === 'string' && typeof valB === 'string') {
    return valA.localeCompare(valB)
  }

  // 默认返回 0
  return 0
}
const handleSortChange = async ({ column, prop, order }) => {
  if (order === 'ascending') {
    list.value.sort((a, b) => customSort(a, b, prop))
  } else if (order === 'descending') {
    list.value.sort((a, b) => customSort(b, a, prop))
  } else {
    await getList() // 恢复原始数据
  }
  spanMap.value = computeSpanMap(list.value)
}
const handleFilterSubmit = (formData) => {
  Object.assign(queryParams, {
    ...queryParams,
    pageNo: 1,
    ...formData,
  })
  getList()
}
// 筛选重置
const handleFilterReset = (formData) => {
   Object.assign(queryParams, {
    pageNo: 1,
    ...formData,
  })
  getList()
}
/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前数据？')
    // 发起删除
    await delScale({id})
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportScale(queryParams)
    download.excel(data, '生产秤列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>