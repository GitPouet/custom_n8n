<template>
  <transition name="slide-up">
    <section
      v-if="open"
      class="fixed bottom-0 left-1/2 z-[1100] w-[520px] -translate-x-1/2 rounded-t-2xl border border-white/10 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur"
    >
      <header class="mb-3 flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold">Share workflow</h3>
          <p class="text-xs text-white/60">Workflow {{ workflowId }}</p>
        </div>
        <button class="text-white/60 hover:text-white" @click="close">Close</button>
      </header>

      <div v-if="loading" class="py-4 text-white/60">Loading collaborators…</div>

      <div v-else class="space-y-4">
        <form class="flex items-center gap-2" @submit.prevent="share">
          <select v-model="selectedUser" class="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white">
            <option disabled value="">Select teammate</option>
            <option v-for="user in availableUsers" :key="user.id" :value="user.id">
              {{ user.firstName || user.email }}
            </option>
          </select>
          <select v-model="selectedRole" class="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white">
            <option value="viewer">Viewer</option>
            <option value="editor">Editor</option>
            <option value="owner">Owner</option>
          </select>
          <button class="rounded-lg bg-n8n-primary px-3 py-2 text-sm text-white" :disabled="!selectedUser">Share</button>
        </form>

        <ul class="space-y-2 text-sm">
          <li v-for="collaborator in collaborators" :key="collaborator.userId" class="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
            <span>
              {{ collaborator.displayName }}
              <span class="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide">
                {{ collaborator.role }}
              </span>
            </span>
            <button class="text-white/60 hover:text-white" @click="revoke(collaborator.userId)">Remove</button>
          </li>
        </ul>
      </div>
    </section>
  </transition>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useEventBus } from '@vueuse/core';
import { fetchUsers, shareWorkflow, revokeWorkflowShare, type User } from '@/api/users';
import { useWorkflowStore } from '@/stores/workflowStore';

interface Collaborator {
  userId: string;
  displayName: string;
  role: string;
}

const workflowId = ref<string | null>(null);
const collaborators = ref<Collaborator[]>([]);
const users = ref<User[]>([]);
const open = ref(false);
const loading = ref(false);
const selectedUser = ref('');
const selectedRole = ref<'viewer' | 'editor' | 'owner'>('viewer');

const workflowStore = useWorkflowStore();

const bus = useEventBus<string>('workflow:collaboration');
bus.on(async (id) => {
  workflowId.value = id;
  open.value = true;
  selectedUser.value = '';
  loading.value = true;
  try {
    if (!users.value.length) {
      users.value = await fetchUsers();
    }
    const workflow = workflowStore.workflows.find((item) => item.id === id);
    collaborators.value = (workflow?.metadata.collaborators ?? []).map((userId) => {
      const user = users.value.find((candidate) => candidate.id === userId);
      return {
        userId,
        displayName: user?.firstName || user?.email || userId,
        role: 'editor',
      } satisfies Collaborator;
    });
  } catch (error) {
    console.error('[n8n-ux-enhancer] Failed to load collaborators', error);
  } finally {
    loading.value = false;
  }
});

const availableUsers = computed(() =>
  users.value.filter((user) => !collaborators.value.some((collab) => collab.userId === user.id)),
);

async function share() {
  if (!workflowId.value || !selectedUser.value) return;
  try {
    await shareWorkflow(workflowId.value, [{ userId: selectedUser.value, role: selectedRole.value }]);
    collaborators.value.push({
      userId: selectedUser.value,
      displayName: users.value.find((user) => user.id === selectedUser.value)?.firstName || selectedUser.value,
      role: selectedRole.value,
    });
    const workflow = workflowStore.workflows.find((item) => item.id === workflowId.value);
    if (workflow) {
      workflowStore.applyMetadata(workflowId.value, {
        ...workflow.metadata,
        collaborators: collaborators.value.map((collab) => collab.userId),
      });
    }
    selectedUser.value = '';
  } catch (error) {
    console.error('[n8n-ux-enhancer] Failed to share workflow', error);
  }
}

async function revoke(userId: string) {
  if (!workflowId.value) return;
  try {
    await revokeWorkflowShare(workflowId.value, userId);
    collaborators.value = collaborators.value.filter((collab) => collab.userId !== userId);
    const workflow = workflowStore.workflows.find((item) => item.id === workflowId.value);
    if (workflow) {
      workflowStore.applyMetadata(workflowId.value, {
        ...workflow.metadata,
        collaborators: collaborators.value.map((collab) => collab.userId),
      });
    }
  } catch (error) {
    console.error('[n8n-ux-enhancer] Failed to revoke share', error);
  }
}

function close() {
  open.value = false;
  workflowId.value = null;
}
</script>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(30px);
  opacity: 0;
}
</style>
