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
            <el-button plain type="primary" @click="openForm('create')">
              <Icon class="mr-5px" icon="ep:plus" /> 新建
            </el-button>
            <el-button :loading="exportLoading" plain type="success" @click="handleExport">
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
        :data="tableData"
        border
        fit
        @sort-change="handleSortChange"
        style="width: 100%"
        class="no-wrap-table"
        :default-sort="{ prop: 'sort', order: 'ascending' }"
      >
        <el-table-column
          v-for="column in selectedColumns"
          :key="column.key"
          :prop="column.key"
          :label="column.label"
          :align="column.align"
          :min-width="column.minWidth"
          :sortable="column.sortable"
          resizable
        >
          <template #default="{ row }" v-if="column.render">
            <component :is="() => column.render(h, { row })" />
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        v-model:page="queryParams.pageNo"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>
    <QuantityUnitForm ref="quantityUnitFormRef" @success="getList" />
  </div>
</template>
<script setup lang="ts">
import { ref, h } from 'vue'
import RightToolbar from '@/components/RightToolbar/index.vue'
import FilterForm from '@/components/FilterForm/index.vue'
import dayjs from 'dayjs'
import {
  getUnitNameList,
  deleteUnitName,
  exportUnitNameList
} from '@/api/baseInfo/materialProperties'
import { useMessage } from '@/hooks/web/useMessage'
import { useI18n } from '@/hooks/web/useI18n'
import download from '@/utils/download'
import { sortTableData, sortData } from '../../utils'

import QuantityUnitForm from './QuantityUnitForm.vue'
import { ref as vueRef } from 'vue'

const message = useMessage()
const { t } = useI18n()
const loading = ref(false)
const total = ref(0)
const exportLoading = ref(false)
const queryParams = ref({ pageNo: 1, pageSize: 10, quantityUnitCode: '', quantityUnitName: '' })
const tableData = ref<any[]>([])
const columns = ref([
  {
    key: 'unitName',
    label: '数量单位名称',
    align: 'center',
    minWidth: 220,
    showSearch: true,
    searchType: 'input',
    searchValue: 'unitName',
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
    minWidth: 150,
    fixed: 'right',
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
const quantityUnitFormRef = vueRef()

onMounted(() => {
  getList()
  selectedColumns.value = columns.value.filter((col) => col.visible !== false)
})
function handleFilterSubmit(formdata) {
  queryParams.value = { pageNo: 1, pageSize: 10, ...formdata }
  getList()
}
function handleFilterReset(formdata) {
  queryParams.value = { pageNo: 1, pageSize: 10, ...formdata }
  getList()
}
// 已选中列（默认全选）
const selectedColumns = ref(columns.value)

function handleUpdateColumns(newColumns) {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
async function handleExport() {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await exportUnitNameList(queryParams.value)
    download.excel(data, '数量单位列表.xls')
  } catch (error: any) {
    console.error(error.message)
  } finally {
    exportLoading.value = false
  }
}
async function handleDelete(row) {
  try {
    // 删除的二次确认
    await message.delConfirm('确定删除当前数量单位?')
    await deleteUnitName(row.id)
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
function openForm(type = 'create', row?) {
  quantityUnitFormRef.value && quantityUnitFormRef.value.open(type, row)
}
async function getList() {
  /** 查询列表 */
  loading.value = true
  try {
    const params = {
      ...queryParams.value
    }
    const data = await getUnitNameList(params)

    // 对数据进行排序（按sort字段升序）
    const sortedData = sortTableData(data.list)
    tableData.value = sortedData
    total.value = data.total
  } catch (error: any) {
    console.error(error.message)
  } finally {
    loading.value = false
  }
}
function handleSortChange({ prop, order }) {
  if (!order || prop !== 'sort') {
    // 没有排序或不是sort列时，按默认排序（sort字段升序）
    const sortedData = sortTableData(tableData.value)
    tableData.value = sortedData
    return
  }

  // 只处理sort列的排序
  const sortedData = sortData(tableData.value, order)
  tableData.value = sortedData
}
</script>
<style scoped>
.table-config-container {
  padding: 10px;
}
</style>
