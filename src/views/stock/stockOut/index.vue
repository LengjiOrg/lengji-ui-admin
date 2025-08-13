<template>
  <ContentWrap>
    <FilterForm
      v-model="columns"
      :items="columns"
      :labelWidth="100"
      :itemsPerRow="4"
      @submit="handleFilterSubmit"
      @reset="handleFilterReset"
    >
      <template #extraActions>
        <div>
          <el-button type="primary" plain @click="openForm('create')">
            <Icon icon="ep:plus" class="mr-5px" /> 新建
          </el-button>
          <el-button :loading="exportLoading" type="success" plain @click="handleExport">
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
        :formatter="col.formatter || formatter"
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
  <StockOutForm :deptTree="deptTree" ref="formRef" @success="getList" />
  <StockOutDetail :stateMap="stateMap" ref="detailRef" />
</template>

<script setup lang="ts" name="wareHouse">
import { ref, computed, h, watchEffect } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import dayjs from 'dayjs'
import { WarehouseApi, WarehouseVO } from '@/api/base/warehouse'
import StockOutForm from './StockOutForm/index.vue'
import StockOutDetail from './StockOutForm/detail.vue'
import { object } from 'vue-types'
import * as DeptApi from '@/api/system/dept'
import { queryOut, deleteOut, recallOut, distributeOut, exportOut } from '@/api/stock/outStock'
import { defaultProps, handleTree } from '@/utils/tree'

/** 基础仓库信息 列表 */
defineOptions({ name: 'Warehouse' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
// 原始列定义
const columns = ref([
  {
    key: 'requisitionNo',
    label: '出库申请单号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'requisitionNo'
  },
  {
    key: 'businessDate',
    label: '计划出库日期',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'businessDate',
    // 日期展示格式化
    dateFormatter: dateFormatter
  },
  {
    key: 'requisitionTypeName',
    label: '出库类型',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'requisitionType',
    options: [
      { label: '报损出库', value: '1' },
      { label: '样品领料', value: '2' },
      { label: '质检领料', value: '3' },
      { label: '食堂领料', value: '4' },
      { label: '低耗出库', value: '5' }
    ]
  },
  {
    key: 'applicantDepartmentName',
    label: '申请部门',
    sortable: true,
    showSearch: true,
    searchType: 'treeSelect',
    searchValue: 'applicantDepartment',
    valueKey: 'deptId'
  },
  {
    key: 'stateName',
    label: '单据状态',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    options: [
      { label: '待下发', value: '14' },
      { label: '待出库', value: '15' },
      { label: '出库中', value: '16' },
      { label: '已完结', value: '5' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: stateMap[params.row.state]
          },
          params.row.stateName || '-'
        )
      ])
    }
  },
  {
    key: 'memo',
    label: '备注',
    sortable: true
  },
  {
    key: 'creator',
    label: '创建人',
    sortable: true
  },
  {
    key: 'createTime',
    label: '创建时间',
    sortable: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'updater',
    label: '修改人',
    sortable: true
  },
  {
    key: 'updateTime',
    label: '修改时间',
    sortable: true,
    formatter: (_row, _column, cellValue) => {
      if (!cellValue) return '-'
      return dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    key: 'operation',
    label: '操作',
    fixed: 'right',
    width: 200,
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => openDetail(params.row.id)
          },
          '详情'
        )
      ]
      const removeBtn = params.row.state == 14 && h(
        ElButton,
        {
          type: 'danger',
          link: true,
          onClick: () => handleDelete(params.row.id)
        },
        '删除' // 待确认状态可以删
      )
      let otherBtns = params.row.state == 14 && h(
        ElButton,
        {
          type: 'primary',
          link: true,
          onClick: () => openForm('edit', params.row.id)
        },
        '编辑'
      )
      const downBtn = params.row.state == 14 && h(
        ElButton,
        {
          type: 'primary',
          link: true,
          onClick: () => handleDown(params.row.id)
        },
        '下发到秤' // 待确认状态可以删
      )
       const revertBtn = params.row.state == 15 && h(
        ElButton,
        {
          type: 'warning',
          link: true,
          onClick: () => handleRevert(params.row.id)
        },
        '撤销' // 待确认状态可以删
      )
      return h('div', [...baseBtns, otherBtns, downBtn, revertBtn, removeBtn])
    }
  }
])
const selectedColumns = ref(columns.value)

const loading = ref(true) // 列表的加载中
const list = ref<WarehouseVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  requisitionNo: undefined,
  businessDateStart: undefined,
  businessDateEnd: undefined,
  requisitionType: undefined,
  applicantDepartment: undefined,
  businessDate: undefined,
  state: undefined
})
const stateMap = {
  14: 'primary',
  15: 'info',
  16: 'warning',
  5: 'success'
}
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const deptTree = ref() // 树形结构

/** 获得部门树 */
const getTree = async () => {
  deptTree.value = []
  const data = await DeptApi.getSimpleDeptList()
  // let dept: Tree = { id: 0, name: '顶级部门', children: [] }
  // dept.children = handleTree(data)
  const dept = handleTree(data)
  console.log('dept',dept,data);
  
  deptTree.value = dept
  columns.value?.forEach((item) => {
    if (item.key === 'applicantDepartmentName') {
      item.options = dept
    }
  })
}

const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { businessDate, ...rest } = queryParams;
    const businessDateStart = businessDate?.[0]
    const businessDateEnd = businessDate?.[1]
    const data = await queryOut({...rest, businessDateStart, businessDateEnd})
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleFilterSubmit = (formData) => {
  Object.assign(queryParams, {
    ...queryParams,
    pageNo: 1,
    ...formData
  })
  getList()
}
// 筛选重置
const handleFilterReset = (formData) => {
  Object.assign(queryParams, {
    pageNo: 1,
    ...formData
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
const detailRef = ref()
const openDetail = (id: number) => {
  detailRef.value.open(id)
}
/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm(`确定删除当前单据？`)
    // 发起删除
    await deleteOut({id})
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}
// 下发到秤
const handleDown = async (id: number) => {
  try {
    // 下发的二次确认
    await message.confirm('确定将当前单据下发到电子秤上？')
    // 发起下发
    const res = await distributeOut({id})
    if (res) {
      message.success('下发成功')
      // 刷新列表
      await getList()
    } else {
      message.error(res.msg || '下发失败')
    }
  } catch {}
}
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
     const { businessDate, ...rest } = queryParams;
    const businessDateStart = businessDate?.[0]
    const businessDateEnd = businessDate?.[1]
    const data = await exportOut({...rest, businessDateStart, businessDateEnd})
    download.excel(data, '出库申请.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
const handleRevert = async (id) => {
  try {
    // 撤销的二次确认
    await message.confirm('确定撤销当前单据？')
    const res = await recallOut({id})
    if (res) {
      message.success('撤销成功')
      // 刷新列表
      await getList()
    } else {
      message.error(res.msg || '撤销失败')
    }
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getTree()
  getList()
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>
