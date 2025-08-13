<template>
  <ContentWrap>
    <div class="tip">
      <Icon icon="ep:warning" class="text-yellow-500" />
      入库即出库：对于少部分物料，在采购入库后，直接生产领用的，可在生成采购入库记录后，同时生成对应的生产领料出库记录
    </div>
  </ContentWrap>
  <ContentWrap>
    <div class="warehouse-list">
      <el-row v-for="(item, idx) in warehouse" :key="idx">
        <el-col :span="10">
          <el-form-item label="物料编码：">
            <el-select
              :disabled="formType == 'detail'"
              filterable
              clearable
              :filter-method="filterMaterialOption"
              v-model="item.materialCode"
              @change="updateWarehouseName(item)"
              placeholder="请选择"
              class="!w-190px"
            >
              <el-option
                v-for="material in filteredLocalOptions(materialList)"
                :key="material.code"
                :label="material.code"
                :value="material.code"
              >
                <span>{{ material.name }}</span>
                <span>({{ material.code }})</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="10">
          <el-form-item label="物料名称">
            <el-input
              v-model="item.materialName"
              placeholder="请输入物料名称"
              disabled
              class="!w-200px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4" v-if="formType != 'detail'">
          <el-button type="primary" @click="addWarehouse(idx)"><Icon icon="ep:plus" /></el-button>
          <el-button type="danger" v-show="warehouse?.length > 1" @click="delWarehouse(idx)">
            <Icon icon="ep:minus" />
          </el-button>
        </el-col>
      </el-row>
    </div>
    <div class="footer-buttons">
      <el-button
        type="primary"
        @click="submitForm"
        :disabled="formLoading">保存</el-button>
      <el-button
        type="info"
        @click="cancelForm"
        :disabled="formLoading">取消</el-button>
    </div>
  </ContentWrap>
</template>
<script setup lang="ts" name="Scale">
import { ref, computed, h, watchEffect } from 'vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { sortByField } from '@/utils/common'
import { queryDictData } from '@/api/purchase'
import { getInOut, createInOut, updateInOut } from '@/api/base/inout'
import { checkPermi } from '@/utils/permission' // 权限判断函数
import {
  queryMaterial,
} from '@/api/purchase'
import ScaleForm from './ScaleForm/index.vue'
import { object } from 'vue-types'

const message = useMessage() // 消息弹窗
const updateFlag = ref(false) // 更新标志
/** 基础仓库信息 列表 */
defineOptions({ name: 'Scale' })
const warehouse = ref([{
  materialCode: '',
  materialName: '',
}])
// const inoutList = ref([])
const getInoutList = async () => {
  try {
    const res = await getInOut({})
    if (res?.length > 0) {
      warehouse.value = res
      updateFlag.value = true
    } else {
      warehouse.value = [{
        materialCode: '',
        materialName: '',
      }]
    }
  } catch (error) {
    warehouse.value = [{
      materialCode: '',
      materialName: '',
    }]
    console.error('获取入库出库列表失败:', error)
  }
}

const materialList = ref([]) // 物料列表

const addWarehouse = (index) => {
  warehouse.value.splice(index + 1, 0, {
    materialName: '',
    materialCode: '',
  })
}
const delWarehouse = (index) => {
  warehouse.value.splice(index, 1)
}
const localFilterText = ref()
// 自定义过滤方法，支持按 name 和 code 搜索
const filterMaterialOption = (val, options) => {
  localFilterText.value = val;
}
const filteredLocalOptions = (localOptions) => {
  if (!localFilterText.value) return localOptions
  const res = localOptions.filter(item => 
    item.name.includes(localFilterText.value) ||
    item.value.toString().includes(localFilterText.value))
  return res
}
  // 获取物料列表
const getMaterialList = async () => {
  try {
    const res = await queryMaterial({
      pageNo: 1,
      pageSize: 100,
      pageFlag: false,
    })
    const supplierList = res.list.map((item) => {
      return {
        ...item,
        name: item.name,
        code: item.code,
        label: item.code,// `${item.name}(${item.code})`,
        value: item.code,
      }
    })
    materialList.value = supplierList
  } catch (error) {
    console.error('获取物料列表失败:', error)
  }
}
const updateWarehouseName = (currentItem) => {
  const selectedMaterial = materialList.value.find(
    (material) => material.value === currentItem.materialCode
  );
  if (selectedMaterial) {
    currentItem.materialName = selectedMaterial.name;
  } else {
    currentItem.materialName = '';
  }
  console.log('currentItem',selectedMaterial,currentItem);
  
};
const submitForm = async () => {
  // 提交表单逻辑
  try {
    const url = updateFlag.value ? updateInOut : createInOut;
    const list = warehouse.value
      .filter(item => item.materialCode) // 可选：过滤掉空值
      .map(item => item.materialCode)
    const res = await url({materialCodeList: list});
    if (res) {
      message.success('仓库信息已保存！');
    } else {
      message.error(res.message);
    }
  } catch (error) {
    console.error('提交仓库信息失败:', error);
  }
}
const cancelForm = () => {
  getInoutList()
}
onMounted(() => {
  getMaterialList()
  getInoutList()
})
</script>
<style scoped>
.warehouse-list {
  width: 50%;
}
.footer-buttons {
  width: 50%;
  text-align: center;
  margin-top: 20px;
  margin-bottom: 30px;
}
.tip {
  display: flex;
  align-items: center;
  color: #333;
}
</style>