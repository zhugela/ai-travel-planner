<template>
  <a class="skip-link" href="#main-content">跳到主要内容</a>

  <div class="app-shell">
    <aside class="sidebar" aria-label="主导航">
      <RouterLink class="brand" to="/chat" aria-label="漫游计划首页">
        <span class="brand-mark" aria-hidden="true">
          <el-icon><Compass /></el-icon>
        </span>
        <span class="brand-copy">
          <strong>漫游计划</strong>
          <small>AI TRAVEL STUDIO</small>
        </span>
      </RouterLink>

      <nav class="nav-list" aria-label="旅行功能">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :aria-label="`${item.label}：${item.description}`"
        >
          <span class="nav-icon" aria-hidden="true">
            <el-icon><component :is="item.icon" /></el-icon>
          </span>
          <span class="nav-copy">
            <strong>{{ item.label }}</strong>
            <small>{{ item.description }}</small>
          </span>
        </RouterLink>
      </nav>

      <section class="sidebar-note" aria-labelledby="sidebar-note-title">
        <div class="note-orbit" aria-hidden="true"></div>
        <p class="note-kicker">灵感提示</p>
        <h2 id="sidebar-note-title">不用一次想清楚</h2>
        <p>先告诉 AI 你想去哪里，预算和偏好可以边聊边补充。</p>
        <RouterLink to="/chat" class="note-link">
          开始规划
          <el-icon aria-hidden="true"><ArrowRight /></el-icon>
        </RouterLink>
      </section>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <div>
          <p class="topbar-label">当前空间</p>
          <p class="topbar-title">{{ currentNav.label }}</p>
        </div>
        <div class="service-status" role="status" aria-label="AI 服务在线">
          <span class="status-dot" aria-hidden="true"></span>
          AI 服务在线
        </div>
      </header>

      <main id="main-content" class="app-main" tabindex="-1">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowRight,
  Calendar,
  ChatDotRound,
  Collection,
  Compass,
  MagicStick
} from '@element-plus/icons-vue'

const route = useRoute()

const navItems = [
  { path: '/chat', label: '旅行对话', description: '从一个想法开始', icon: ChatDotRound },
  { path: '/report', label: '智能行程', description: '整理成清晰计划', icon: Calendar },
  { path: '/agent', label: '旅行工具', description: '让 AI 执行任务', icon: MagicStick },
  { path: '/rag', label: '灵感探索', description: '查询实用旅行知识', icon: Collection }
]

const currentNav = computed(() => navItems.find((item) => item.path === route.path) || navItems[0])
</script>

<style scoped>
.skip-link {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 1000;
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--color-ink);
  color: white;
  text-decoration: none;
  transform: translateY(-160%);
  transition: transform 180ms ease;
}

.skip-link:focus {
  transform: translateY(0);
}

.app-shell {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.sidebar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 30px 22px 22px;
  overflow: hidden;
  background:
    radial-gradient(circle at 12% 12%, rgba(242, 106, 75, 0.16), transparent 27%),
    linear-gradient(180deg, #173850 0%, #102c42 100%);
  color: white;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  color: white;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.12);
  color: #ffc2af;
  font-size: 23px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
}

.brand-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.brand-copy strong {
  font-family: var(--font-display);
  font-size: 20px;
  letter-spacing: 0.05em;
}

.brand-copy small {
  margin-top: 1px;
  color: rgba(255, 255, 255, 0.55);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 42px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 62px;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 15px;
  color: rgba(255, 255, 255, 0.68);
  text-decoration: none;
  transition: color 180ms ease, background 180ms ease, border-color 180ms ease, transform 180ms ease;
}

.nav-link:hover {
  color: white;
  background: rgba(255, 255, 255, 0.07);
  transform: translateX(2px);
}

.nav-link.router-link-active {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.13);
  color: white;
  box-shadow: inset 3px 0 0 #ff8b6c;
}

.nav-icon {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.08);
  font-size: 18px;
}

.router-link-active .nav-icon {
  background: rgba(255, 159, 130, 0.18);
  color: #ffc1ad;
}

.nav-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.nav-copy strong {
  font-size: 14px;
  font-weight: 700;
}

.nav-copy small {
  margin-top: 1px;
  color: rgba(255, 255, 255, 0.45);
  font-size: 11px;
  white-space: nowrap;
}

.router-link-active .nav-copy small {
  color: rgba(255, 255, 255, 0.66);
}

.sidebar-note {
  position: relative;
  margin-top: auto;
  padding: 19px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.08);
}

.note-orbit {
  position: absolute;
  right: -28px;
  bottom: -36px;
  width: 108px;
  height: 108px;
  border: 18px solid rgba(242, 106, 75, 0.16);
  border-radius: 50%;
}

.note-kicker {
  margin: 0 0 7px;
  color: #ffb39e;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.16em;
}

.sidebar-note h2 {
  position: relative;
  margin: 0;
  font-family: var(--font-display);
  font-size: 18px;
}

.sidebar-note p:not(.note-kicker) {
  position: relative;
  margin: 8px 0 15px;
  color: rgba(255, 255, 255, 0.62);
  font-size: 12px;
  line-height: 1.7;
}

.note-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: white;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

.workspace {
  min-width: 0;
}

.topbar {
  display: flex;
  min-height: 72px;
  align-items: center;
  justify-content: space-between;
  padding: 14px clamp(22px, 4vw, 54px);
  border-bottom: 1px solid rgba(203, 194, 182, 0.7);
  background: rgba(245, 241, 233, 0.82);
  backdrop-filter: blur(14px);
}

.topbar-label,
.topbar-title {
  margin: 0;
}

.topbar-label {
  color: var(--color-faint);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.topbar-title {
  color: var(--color-ink);
  font-size: 14px;
  font-weight: 700;
}

.service-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 11px;
  border: 1px solid #d8ddd7;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.55);
  color: var(--color-teal);
  font-size: 11px;
  font-weight: 700;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #45a077;
  box-shadow: 0 0 0 4px rgba(69, 160, 119, 0.12);
}

.app-main {
  width: min(100%, 1460px);
  margin: 0 auto;
  padding: clamp(26px, 4vw, 52px);
}

@media (max-width: 960px) {
  .app-shell {
    display: block;
  }

  .sidebar {
    position: sticky;
    display: block;
    width: 100%;
    height: auto;
    padding: 14px 18px 0;
    overflow: visible;
    background: linear-gradient(135deg, #173850, #102c42);
  }

  .brand {
    width: fit-content;
  }

  .brand-mark {
    width: 38px;
    height: 38px;
    flex-basis: 38px;
    border-radius: 12px;
    font-size: 20px;
  }

  .brand-copy strong {
    font-size: 17px;
  }

  .nav-list {
    display: grid;
    grid-template-columns: repeat(4, minmax(112px, 1fr));
    gap: 5px;
    margin-top: 13px;
    padding-bottom: 10px;
    overflow-x: auto;
  }

  .nav-link {
    min-height: 46px;
    justify-content: center;
    padding: 8px 10px;
    border-radius: 12px;
  }

  .nav-link:hover {
    transform: none;
  }

  .nav-link.router-link-active {
    box-shadow: inset 0 -3px 0 #ff8b6c;
  }

  .nav-icon {
    width: 30px;
    height: 30px;
    flex-basis: 30px;
    border-radius: 9px;
    font-size: 16px;
  }

  .nav-copy small,
  .sidebar-note {
    display: none;
  }

  .topbar {
    display: none;
  }

  .app-main {
    padding: 28px 22px 40px;
  }
}

@media (max-width: 560px) {
  .sidebar {
    padding-right: 12px;
    padding-left: 12px;
  }

  .brand-copy small {
    display: none;
  }

  .nav-list {
    grid-template-columns: repeat(4, minmax(78px, 1fr));
  }

  .nav-link {
    flex-direction: column;
    gap: 2px;
    min-height: 58px;
    padding: 6px 5px;
  }

  .nav-copy strong {
    font-size: 11px;
    white-space: nowrap;
  }

  .nav-icon {
    height: 26px;
    background: transparent;
  }

  .app-main {
    padding: 24px 15px 34px;
  }
}
</style>
