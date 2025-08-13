<template>
  <el-row :gutter="20" class="content">
    <el-col :span="4" class="content-left">
      <ContentWrap class="content-left-wrap"> 
        <section-title>物料分类</section-title>
          <el-input v-model="filterText" placeholder="输入关键字查询" />
          <el-tree
            class="tree-container"
            ref="treeRef"
            :data="data"
            highlight-current="true"
            :filter-node-method="filterNode"
            node-key="id"
            :expand-on-click-node='false'
            :default-expanded-keys="expandedKeys"
            :props="defaultProps" @node-click="handleNodeClick">
              <template #default="{ node, data: dateNew }">
                <span v-html="highlightText(node.label, filterText, dateNew)"></span>
              </template>
            </el-tree>
      </ContentWrap>
    </el-col>
    <el-col :span="20">
      <ContentWrap>
        <FilterForm
          v-model="columns"
          :items="columns"
          :labelWidth="100"
          @submit="handleFilterSubmit"
          @reset="handleFilterReset"
        >
          <template #extraActions>
            <div>
              <el-button type="primary" plain @click="addMaterial">
                <Icon icon="ep:plus" class="mr-5px" /> 新建
              </el-button>
              <el-button :loading="exportLoading" type="success" plain @click="handleExport">
                <Icon icon="ep:download" class="mr-5px" /> 导出Excel
              </el-button>
            </div>
          </template>
        </FilterForm>
      </ContentWrap>
      <ContentWrap class="table-config-content">
        <RightToolbar
          storage-key="purchaseOrderColumnSetting"
          class="config-btn"
          :columns="columns"
          @update:columns="handleUpdateColumns"
        />
        <!-- 表格区域 .slice((currentPage - 1) * pageSize, currentPage * pageSize) -->
        <el-table
          :default-sort="{ prop: 'date', order: 'descending' }"
          :data="tableData"
          height="570"
          border
          ref="tableRef"
          class="draggable-table"
          style="width: 100%"
          :row-key="getRowKey"
          v-loading="loading"
          @sort-change="handleSortChange"
          @selection-change="handleSelectionChange"
        >
          <!-- <el-table-column type="selection" :reserve-selection="true" width="55" /> -->
          <el-table-column
            v-for="col in selectedColumns"
            :key="col.key"
            :prop="col.key"
            :label="col.label"
            :width="col.width || 110"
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
        <Pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          @pagination="getList"
        />
      </ContentWrap>
    </el-col>
  </el-row>
  <MaterielForm
    :treeList="treeList"
    :orderType="orderType"
    :detailId="detailInfo?.id"
    :frozenList="frozenList"
    :typeList="typeList"
    @success="getList"
    ref="materielFormRef" />
</template>

<script setup name="materielInfo">
import { ref, computed, h, watchEffect } from 'vue'
import { ElTree } from 'element-plus'
import { sortByField } from '@/utils/common'
import download from '@/utils/download'
import {
  queryMaterial,
  queryClassification,
  classificationDel,
  exportMaterial
} from '@/api/base/material'
import {
  queryDictData,
} from '@/api/purchase'
import MaterielForm from './MaterielForm/index.vue';

const message = useMessage() // 消息弹窗
const materielFormRef = ref(null);
const filterText = ref('')
const treeRef = ref()
const expandedKeys = ref([])
watch(filterText, (val) => {
  treeRef.value?.filter(val)
})
const formatter = (row, column, cellValue, index) => {
  return cellValue || '-'
}
const filterNode = (value, data, node) => {
  if (!value) return true
  // 检查当前节点是否匹配
  const currentMatch = data.name.includes(value);
  
  // 检查是否有任何父节点匹配
  let parentMatch = false;
  let parent = node.parent;
  while (parent && parent.level > 0) {
    if (parent.data.name.includes(value)) {
      parentMatch = true;
      break;
    }
    parent = parent.parent;
  }
  
  // 如果当前节点或任何父节点匹配，则显示该节点
  return currentMatch || parentMatch;
  // console.log('筛选',data.name.includes(value));
  // return shouldShowNode(data, value)
  // return data.name.includes(value)
}
// 高亮函数
const highlightText = (text, searchText) => {
  if (!searchText) return text;
  
  const regex = new RegExp(`(${escapeRegExp(searchText)})`, 'gi');
  return text.replace(regex, '<span style="color: #409eff; font-weight: bold;">$1</span>');
};

// 转义正则特殊字符
const escapeRegExp = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};
const data = ref([])

const defaultProps = {
  children: 'children',
  label: 'name'
}
const addMaterial = () => {
  materielFormRef.value?.open('add')
}
const getRowKey = (row) => {
  return row.detailsId
}
const detailInfo = ref()
const handleForm = (type, row) => {
  detailInfo.value = row
  materielFormRef.value?.open(type)
}
// 获取采购类型
const orderType = ref([])
const getOrderType = async () => {
  try {
    const res = await queryDictData({
      pageNo: 1,
      pageSize: 100,
      dictType: 'purchase_order_type'
    })
    res.list = sortByField(res.list, 'sort')
    columns.value.forEach((item) => {
      if (item.key === 'procurementTypeName') {
        console.log('采购类型',item,res.list);
        
        item.options = res.list
      }
    })
    orderType.value = res.list
  } catch (error) {
    console.error('获取订单类型失败:', error)
  }
}
const queryParams = ref({})
// 原始列定义
const columns = ref([
  {
    key: 'code',
    label: '物料编码',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'code',
  },
  {
    key: 'name',
    label: '物料名称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'name',
    width: 160
  },
  {
    key: 'alias',
    label: '物料简称',
    sortable: true,
    showSearch: true,
    searchType: 'input',
    searchValue: 'alias',
    width: 160
  },
  {
    key: 'unitName',
    label: '数量单位',
    sortable: true,
    width: 160
  },
  {
    key: 'piecesUnitName',
    label: '件数单位',
    sortable: true,
    width: 160
  },
  {
    key: 'batchEnable',
    label: '启用批次管理',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'batchEnable',
    options: [
      { label: '是', value: '1' },
      { label: '否', value: '2' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.batchEnable ? 'success' : 'primary',
          },
          params.row.batchEnable ? '是' : '否'
        ),
      ])
    }
  },
  {
    key: 'scaleRequired',
    label: '是否必须称重',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'scaleRequired',
    options: [
      { label: '是', value: '1' },
      { label: '否', value: '2' }
    ],
    render: (h, params) => {
      return h('div', [
        h(
          ElTag,
          {
            type: params.row.scaleRequired ? 'success' : 'primary',
          },
          params.row.scaleRequired ? '是' : '否'
        ),
      ])
    }
  },
  {
    key: 'procurementTypeName',
    label: '所属采购类型',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'procurementType',
    // render: (h, params) => {
    //   return h('div', [
    //     h(
    //       ElTag,
    //       // {
    //       //   type: params.row.storeStatus === '5' ? 'success' : 'primary',
    //       // },
    //       params.row.procurementTypeName || '-'
    //     ),
    //   ])
    // }
  },
  {
    key: 'freshTypeName',
    label: '鲜/冻品',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'freshType',
  },
  {
    key: 'pigProductName',
    label: '是否猪产品类',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'pigProduct',
    options: [
      { label: '是', value: '1' },
      { label: '否', value: '2' }
    ],
  },
   {
    key: 'originTypeName',
    label: '类别',
    sortable: true,
    showSearch: true,
    width: 140,
    searchType: 'select',
    searchValue: 'originType',
  },
  {
    key: 'sort',
    label: '排序',
    sortable: true,
    width: 80
  },
  {
    key: 'description',
    label: '备注',
    sortable: true,
    width: 120
  },
  {
    key: 'creator',
    label: '创建人',
    sortable: true,
    width: 120
  },
   {
    key: 'createTime',
    label: '创建时间',
  },
  {
    key: 'updater',
    label: '修改人',
  },
   {
    key: 'updateTime',
    label: '修改时间',
  },
  {
    key: 'operation',
    label: '操作',
    width: 230,
    fixed: 'right',
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => handleForm('detail', params.row)
          },
          '详情'
        ),
      ]
      const removeBtn = h(
        ElButton,
        {
          type: 'danger',
          link: true,
          onClick: () => handleDelete(params.row)
        },
        '删除' // 待确认状态可以删
      )
      let otherBtns = [];
      // if (params.row.recallButtonFlag) {
        otherBtns = [
          h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => handleForm('edit', params.row)
            },
            '编辑'
          ),
        ]
      // }
      return h('div', [...baseBtns, ...otherBtns, removeBtn])
    }
  }
])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const selectedColumns = ref(columns.value)
const tableData = ref([])
const loading = ref(false) // 表格加载状态
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}

const frozenList = ref([])
const typeList = ref([])
// 获取鲜冻品对应的类别列表
const getTypeList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_origin_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    const groupedData = res.list.reduce((acc, item) => {
      const { remark } = item;
      if (!acc[remark]) {
        acc[remark] = [];
      }
      acc[remark].push({ ...item, remark, id: item.id });
      return acc;
    }, {});    
    typeList.value = groupedData?.['3'];
    columns.value?.forEach((item) => {
      if (item.key === 'originTypeName') {
        item.options = res.list
      }
      // 请求对应的类别接口
    })
    // allTypeList.value = groupedData// res.list
  } catch (error) {
    console.error('获取列表失败:', error)
  }
}
// 获取鲜冻品
const getFrozenList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_fresh_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    columns.value?.forEach((item) => {
      if (item.key === 'freshTypeName') {
        item.options = res.list
      }
      // 请求对应的类别接口
    })
    console.log(' columns.value', columns.value);
    
    await getTypeList()
    frozenList.value = res.list
    console.log('鲜冻品',frozenList.value);
    
  } catch (error) {
    console.error('获取鲜冻品列表失败:', error)
  }
}

// 获取列表
const getList = async () => {
  loading.value = true
  const { batchEnable, pigProduct, scaleRequired, ...restParams } = queryParams.value
  try {
    const res = await queryMaterial({
      pageNo: currentPage.value,
      pageSize: pageSize.value,
      classification: selectedKey.value,
      batchEnable: batchEnable == 1 ? true : batchEnable == 2 ? false : undefined,
      pigProduct: pigProduct == 1 ? true : pigProduct  == 2 ? false : undefined,
      scaleRequired: scaleRequired == 1 ? true : batchEnable == 2 ? false : undefined,
      ...restParams
    })
    tableData.value = res.list
    total.value = res.total
    loading.value = false
  } catch (error) {
    console.error('获取列表失败:', error)
    loading.value = false
  }
}

// 筛选重置
const handleFilterReset = (formData) => {
  currentPage.value = 1
  queryParams.value = formData
  getList()
}
// 筛选提交
const handleFilterSubmit = (formData) => {
  console.log('提交筛选:', formData)
  currentPage.value = 1
  formData.arrivalDateStart = formData.arrivalDate?.[0]
  formData.arrivalDateEnd = formData.arrivalDate?.[1]
  formData.deliveryDateStart = formData.deliveryDate?.[0]
  formData.deliveryDateEnd = formData.deliveryDate?.[1]
  queryParams.value = formData
  getList()
}
const classificationTree = ref([])
const selectedKey = ref()
const treeList =  ref([])
// 获取分类树
const getClassificationTree = async () => {
  try {
    const res = await queryClassification({
      pageNum: 1,
      pageSize: 100,
      pageFlag: false,
    })
    console.log('分类',res);
    treeList.value = res
    data.value = [{
      id: '',
      name: '全部',
      children: res
    }]
    // 默认选中第一个节点
    if (res.length > 0 && treeRef.value) {
      const firstNodeId = ''// res[0].id
      expandedKeys.value = [firstNodeId]
      selectedKey.value = firstNodeId
      treeRef.value.setCurrentKey(firstNodeId)
      handleNodeClick({ id: firstNodeId }) // 可选：触发点击事件加载对应数据
      getList()
    }
  } catch (error) {
    getList()
  }
}
const handleNodeClick = (data) => {
  console.log(data)
  selectedKey.value = data.code
}
const operatRow = ref(null)
const handleDelete = async (row) => {
  operatRow.value = row
  await message.confirm(`确定删除当前物料？`)
  try {
    // 这里可以执行删除逻辑
    classificationDel({
      id: operatRow.value.id
    }).then((res) => {
      ElMessage.success('删除成功')
      getList()
    })
  } catch (error) {
    console.error('删除物料失败:', error)
  }
  // deleteVisible.value = true
}
watch(selectedKey, (val) => {
  getList();
})
const exportLoading = ref(false) // 导出的加载中
/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const { batchEnable, ...restQueryParams } = queryParams.value;
    const params = {
      ...restQueryParams,
      classification: selectedKey.value,
      batchEnable: batchEnable == 1 ? true : batchEnable == 2 ? false : undefined,
    }    
    const data = await exportMaterial(params)
    download.excel(data, '物料列表.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}
onMounted(() => {
  getFrozenList();
  getOrderType();
  getClassificationTree();
  // getList();
})
</script>

<style scoped>
.content {
  display: flex;
  height: 100%;
}
.content-left {
  flex-direction: column;
  height: 100%;
}
.content-left-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
  /* min-height: calc(100vh - 200px); */
}
.tree-container {
  flex: 1;
  overflow-y: auto;
  margin-top: 10px;
  min-height: calc(100vh - 260px);
  max-height: calc(100vh - 260px);
}
.config-btn {
  float: right;
  margin-bottom: 10px;
}
</style>