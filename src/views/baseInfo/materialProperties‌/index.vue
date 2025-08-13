<template>
  <div class="table-config-container">
    <el-tabs>
      <el-tab-pane label="物料分类">
        <Classify />
      </el-tab-pane>
      <el-tab-pane label="品牌">
        <Brand />
      </el-tab-pane>
      <el-tab-pane label="型号">
        <Model />
      </el-tab-pane>
      <el-tab-pane label="规格">
        <Spec />
      </el-tab-pane>
      <el-tab-pane label="产地">
        <Origin />
      </el-tab-pane>
      <el-tab-pane label="数量单位">
        <QuantityUnit />
      </el-tab-pane>
      <el-tab-pane label="件数单位">
        <PieceUnit />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts" setup>
import Classify from './components/classify/index.vue'
import Brand from './components/brand/index.vue'
import Model from './components/model/index.vue'
import Spec from './components/spec/index.vue'
import Origin from './components/origin/index.vue'
import QuantityUnit from './components/quantityUnit/index.vue'
import PieceUnit from './components/pieceUnit/index.vue'

defineOptions({ name: 'MaterialProperties' })
</script>

<style scoped>
.table-config-container {
  padding: 10px;
}
</style>
