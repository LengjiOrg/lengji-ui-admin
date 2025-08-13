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
          <el-button
            v-hasPermi="['delivery:routePlan:add']"
            type="primary"
            plain
            @click="openForm('create')"
          >
            <Icon icon="ep:plus" class="mr-5px" /> 新建
          </el-button>
          <el-button
            v-hasPermi="['delivery:routePlan:export']"
            :loading="exportLoading"
            type="success"
            plain
            @click="handleExport"
          >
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
  <!-- <StockOutForm :deptTree="deptTree" ref="formRef" @success="getList" /> -->
  <!-- <StockOutDetail :stateMap="stateMap" ref="detailRef" /> -->
</template>

<script setup lang="ts" name="wareHouse">
import { ref, computed, h, watchEffect } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import dayjs from 'dayjs'
import { WarehouseApi, WarehouseVO } from '@/api/base/warehouse'
import { DeliveryListApi } from '@/api/delivery'
// import StockOutForm from './StockOutForm/index.vue'
// import StockOutDetail from './StockOutForm/detail.vue'
import { object } from 'vue-types'
import * as DeptApi from '@/api/system/dept'
import { checkPermi } from '@/utils/permission' // 权限判断函数
import { queryOut, deleteOut, recallOut, distributeOut, exportOut } from '@/api/stock/outStock'
import { defaultProps, handleTree } from '@/utils/tree'
import router from '@/router'

/** 基础仓库信息 列表 */
defineOptions({ name: 'Warehouse' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
// 原始列定义
const columns = ref([
  {
    key: 'customTime',
    label: '制定日期',
    sortable: true,
    showSearch: true,
    searchType: 'dateRange',
    searchValue: 'customTime',
    // 日期展示格式化
    dateFormatter: dateFormatter
  },
  {
    key: 'creator',
    label: '制单人',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'creator'
  },
  {
    key: 'receiptNo',
    label: '单据号',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'receiptNo'
  },
  {
    key: 'notes',
    label: '备注',
    showSearch: true,
    searchType: 'input',
    searchValue: 'notes'
  },
  {
    key: 'state',
    label: '生效状态',
    sortable: true,
    showSearch: true,
    searchType: 'select',
    searchValue: 'state',
    options: [
      { label: '已生效', value: '1' },
      { label: '未生效', value: '2' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: stateMap[params.row.state]
          },
          params.row.state || '-'
        )
      ])
    }
  },
  {
    key: 'updater',
    label: '修改人',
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
      const removeBtn =
        checkPermi(['delivery:routePlan:delete']) &&
        params.row.stateNo == 2 &&
        h(
          ElButton,
          {
            type: 'danger',
            link: true,
            onClick: () => handleDelete(params.row.id)
          },
          '删除' // 已生效不能删除
        )
      let otherBtns =
        checkPermi(['delivery:routePlan:edit']) &&
        params.row.stateNo == 2 &&
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => openForm('edit', params.row.id)
          },
          '编辑'
        )
      const effectBtn =
        checkPermi(['delivery:routePlan:effect']) &&
        params.row.stateNo == 2 &&
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => handleDown(params.row.id)
          },
          '方案生效'
        )
      const copyBtn =
        checkPermi(['delivery:routePlan:copy']) &&
        h(
          ElButton,
          {
            type: 'warning',
            link: true,
            onClick: () => handleCopy(params.row.id)
          },
          '复制'
        )
      const printBtn =
        checkPermi(['delivery:routePlan:print']) &&
        params.row.stateNo == 1 &&
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => openForm('print', params.row.id)
          },
          '打印'
        )
      return h('div', [effectBtn, ...baseBtns, otherBtns, removeBtn, copyBtn, printBtn])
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
  customTime: undefined,
  state: undefined,
  creator: undefined,
  receiptNo: undefined
})
const stateMap = {
  已生效: 'success',
  未生效: 'warning'
}
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { customTime, ...rest } = queryParams
    const customStartTime = customTime?.[0]
    const customEndTime = customTime?.[1]
    const data = await DeliveryListApi.getDeliveryListPage({
      ...rest,
      customStartTime,
      customEndTime
    })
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
  if (type === 'edit') {
    router.push(`/delivery/routeManage/EditPlan?id=${id}`)
  } else if (type === 'print') {
    router.push(`/delivery/routeManage/PrintPlan?id=${id}`)
  } else {
    router.push(`/delivery/routeManage/AddPlan`)
  }
}
const handleCopy = (id: number) => {
  router.push(`/delivery/routeManage/AddPlan?id=${id}`)
}
const openDetail = (id: number) => {
  router.push(`/delivery/routeManage/DetailPlan?id=${id}`)
}
/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm(`确定删除当前方案？`)
    // 发起删除
    await DeliveryListApi.deleteDelivery({ id })
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}
// 方案生效
const handleDown = async (id: number) => {
  try {
    // 生效的二次确认
    await message.confirm('确定对当前方案生效？')
    // 发起生效
    const res = await DeliveryListApi.getDeliveryEffect({ id })
    if (res) {
      message.success('生效成功')
      // 刷新列表
      await getList()
    } else {
      message.error(res.msg || '生效失败')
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
    const { customTime, ...rest } = queryParams
    const customStartTime = customTime?.[0]
    const customEndTime = customTime?.[1]
    const data = await DeliveryListApi.exportPlanList({ ...rest, customStartTime, customEndTime })
    download.excel(data, '配送线路方案.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
const handleRevert = async (id) => {
  try {
    // 撤销的二次确认
    await message.confirm('确定撤销当前单据？')
    const res = await recallOut({ id })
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
  getList()
})
</script>
<style scoped>
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>
