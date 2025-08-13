<template>
  <div class="flex items-center text-[15px] font-600 mb-2 justify-between">
    <div class="flex items-center">
      <div class="inline-block w-1 h-[15px] mr-2 bg-[var(--el-color-primary)] rounded-1"></div>
      <slot></slot>
    </div>

    <slot name="right"></slot>
  </div>
</template>
