/**
 * Plyr全屏助手 - Content Script
 * 为Plyr播放器提供网页全屏功能
 */

(function() {
  'use strict';

  // ==================== 状态管理 ====================
  const STATE_KEY = 'plyr_fullscreen_enabled';
  let isFullscreen = false;
  let originalStyles = {
    plyrPlayer: null,
    plyrVideoWrapper: null,
    plyrVideo: null
  };

  // DOM元素引用
  let plyrPlayer = null;
  let plyrVideoWrapper = null;
  let plyrVideo = null;
  let floatingButton = null;
  let playEventListeners = []; // 存储所有事件监听器引用
  let plyrInstance = null; // Plyr实例（如果存在）

  // ==================== 工具函数 ====================
  // 保存原始样式
  function saveOriginalStyles() {
    if (plyrPlayer) {
      originalStyles.plyrPlayer = {
        cssText: plyrPlayer.style.cssText
      };
    }
    if (plyrVideoWrapper) {
      originalStyles.plyrVideoWrapper = {
        cssText: plyrVideoWrapper.style.cssText
      };
    }
    if (plyrVideo) {
      originalStyles.plyrVideo = {
        cssText: plyrVideo.style.cssText
      };
    }
  }

  // ==================== 全屏功能 ====================
  // 启用全屏
  function enableFullscreen() {
    if (!plyrPlayer || !plyrVideoWrapper || !plyrVideo) {
      console.log('❌ Plyr播放器元素不存在');
      return false;
    }

    // 如果还没保存过原始样式，先保存
    if (!originalStyles.plyrPlayer) {
      saveOriginalStyles();
    }

    // 强制播放器占满整个窗口
    plyrPlayer.style.cssText = `
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      z-index: 999 !important;
      background: #000 !important;
    `;

    // 去掉Plyr自带的比例限制
    plyrVideoWrapper.style.cssText = `
      padding-bottom: 100% !important;
      height: 100% !important;
    `;

    // 视频铺满且保持比例
    plyrVideo.style.cssText = `
      width: 100% !important;
      height: 100% !important;
      object-fit: contain !important;
    `;

    // 让视频获取焦点，确保方向键能控制快进
    plyrVideo.tabIndex = 0;
    plyrVideo.focus();

    isFullscreen = true;
    saveState(true);
    updateButtonState(true);

    console.log('✅ Plyr播放器已启用网页全屏');
    return true;
  }

  // 禁用全屏（恢复原样）
  function disableFullscreen() {
    if (!plyrPlayer || !plyrVideoWrapper || !plyrVideo) {
      return false;
    }

    // 恢复原始样式
    if (originalStyles.plyrPlayer) {
      plyrPlayer.style.cssText = originalStyles.plyrPlayer.cssText;
    }
    if (originalStyles.plyrVideoWrapper) {
      plyrVideoWrapper.style.cssText = originalStyles.plyrVideoWrapper.cssText;
    }
    if (originalStyles.plyrVideo) {
      plyrVideo.style.cssText = originalStyles.plyrVideo.cssText;
    }

    isFullscreen = false;
    saveState(false);
    updateButtonState(false);

    console.log('⏹️ Plyr播放器已恢复原样');
    return true;
  }

  // 切换全屏
  function toggleFullscreen() {
    if (isFullscreen) {
      disableFullscreen();
    } else {
      enableFullscreen();
    }
  }

  // ==================== 状态存储 ====================
  // 保存状态到chrome.storage
  function saveState(enabled) {
    chrome.storage.local.set({ [STATE_KEY]: enabled }, () => {
      if (chrome.runtime.lastError) {
        console.error('保存状态失败:', chrome.runtime.lastError);
      }
    });
  }

  // 从chrome.storage加载状态
  function loadState(callback) {
    chrome.storage.local.get([STATE_KEY], (result) => {
      const enabled = result[STATE_KEY] || false;
      callback(enabled);
    });
  }

  // ==================== 悬浮按钮 ====================
  // 创建悬浮按钮
  function createFloatingButton() {
    // 如果已存在，先移除
    if (floatingButton && floatingButton.parentNode) {
      floatingButton.parentNode.removeChild(floatingButton);
    }

    const button = document.createElement('div');
    button.id = 'plyr-fullscreen-toggle';
    button.innerHTML = `
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
      </svg>
    `;

    // 按钮样式
    button.style.cssText = `
      position: fixed !important;
      bottom: 20px !important;
      right: 20px !important;
      width: 36px !important;
      height: 36px !important;
      border-radius: 50% !important;
      background-color: #666 !important;
      color: #fff !important;
      cursor: pointer !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.25) !important;
      transition: all 0.3s ease !important;
      z-index: 1000 !important;
      opacity: 0.75 !important;
      user-select: none !important;
    `;

    // 悬停效果
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.1)';
      button.style.opacity = '1';
      button.style.boxShadow = '0 4px 12px rgba(0,0,0,0.35)';
    });

    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)';
      button.style.opacity = isFullscreen ? '1' : '0.75';
      button.style.boxShadow = '0 2px 8px rgba(0,0,0,0.25)';
    });

    // 点击事件
    button.addEventListener('click', toggleFullscreen);

    document.body.appendChild(button);
    floatingButton = button;

    return button;
  }

  // 更新按钮状态
  function updateButtonState(enabled) {
    if (!floatingButton) return;

    if (enabled) {
      // 开启状态：绿色
      floatingButton.style.backgroundColor = '#28a745';
      floatingButton.style.opacity = '1';
    } else {
      // 关闭状态：灰色
      floatingButton.style.backgroundColor = '#666';
      floatingButton.style.opacity = '0.75';
    }
  }

  // 显示按钮
  function showButton() {
    if (floatingButton) {
      floatingButton.style.display = 'flex';
    }
  }

  // 隐藏按钮
  function hideButton() {
    if (floatingButton) {
      floatingButton.style.display = 'none';
    }
  }

  // ==================== 播放事件监听 ====================
  // 处理播放事件
  function handlePlayEvent() {
    console.log('🎬 检测到播放事件，自动启用全屏');
    if (!isFullscreen) {
      enableFullscreen();
    }
  }

  // 设置播放事件监听器（支持多种方式）
  function setupPlayListener() {
    console.log('🔧 开始设置播放事件监听器...');

    // 清理旧的监听器
    removePlayListener();

    // 方式1: 尝试获取Plyr实例并监听其事件
    if (window.Plyr && plyrPlayer) {
      try {
        // Plyr实例可能存储在元素上
        plyrInstance = plyrPlayer.plyr || window.plyr;
        if (plyrInstance) {
          console.log('✅ 找到Plyr实例，监听其playing事件');
          plyrInstance.on('playing', handlePlayEvent);
          playEventListeners.push({ type: 'plyr', instance: plyrInstance, event: 'playing', handler: handlePlayEvent });
        }
      } catch (e) {
        console.log('⚠️ Plyr实例获取失败:', e.message);
      }
    }

    // 方式2: 监听video元素的playing事件
    if (plyrVideo) {
      plyrVideo.addEventListener('playing', handlePlayEvent);
      playEventListeners.push({ type: 'video', element: plyrVideo, event: 'playing', handler: handlePlayEvent });
      console.log('✅ 已监听video元素的playing事件');
    }

    // 方式3: 监听video元素的play事件
    if (plyrVideo) {
      plyrVideo.addEventListener('play', handlePlayEvent);
      playEventListeners.push({ type: 'video', element: plyrVideo, event: 'play', handler: handlePlayEvent });
      console.log('✅ 已监听video元素的play事件');
    }

    // 方式4: 监听Plyr容器上的自定义事件
    if (plyrPlayer) {
      plyrPlayer.addEventListener('plyr playing', handlePlayEvent);
      playEventListeners.push({ type: 'plyr-custom', element: plyrPlayer, event: 'plyr playing', handler: handlePlayEvent });
      console.log('✅ 已监听Plyr自定义playing事件');
    }

    console.log(`✅ 总共设置了 ${playEventListeners.length} 个事件监听器`);
  }

  // 移除所有播放事件监听器
  function removePlayListener() {
    console.log('🧹 清理事件监听器...');

    playEventListeners.forEach(listener => {
      try {
        if (listener.type === 'plyr' && listener.instance) {
          listener.instance.off(listener.event, listener.handler);
        } else if (listener.element) {
          listener.element.removeEventListener(listener.event, listener.handler);
        }
      } catch (e) {
        console.log('⚠️ 清理监听器时出错:', e.message);
      }
    });

    playEventListeners = [];
    plyrInstance = null;
  }

  // ==================== 初始化 ====================
  // 检测Plyr播放器是否存在
  function detectPlyrPlayer() {
    plyrPlayer = document.querySelector('.plyr');
    plyrVideoWrapper = document.querySelector('.plyr__video-wrapper');
    plyrVideo = document.querySelector('#player');

    return plyrPlayer && plyrVideoWrapper && plyrVideo;
  }

  // 初始化插件
  function initialize() {
    console.log('🔍 正在检测Plyr播放器...');

    if (detectPlyrPlayer()) {
      console.log('✅ 检测到Plyr播放器');
      console.log('📍 播放器元素:', {
        plyrPlayer: plyrPlayer?.className,
        plyrVideoWrapper: plyrVideoWrapper?.className,
        plyrVideo: plyrVideo?.tagName + (plyrVideo?.id ? '#' + plyrVideo.id : '')
      });

      // 创建悬浮按钮
      createFloatingButton();

      // 设置播放事件监听
      setupPlayListener();

      // 加载保存的状态
      loadState((enabled) => {
        if (enabled) {
          console.log('📦 恢复之前的状态：全屏已启用');
          enableFullscreen();
        } else {
          console.log('📦 恢复之前的状态：全屏已关闭');
          updateButtonState(false);
        }
        showButton();
      });

      // 暴露调试接口到控制台
      if (typeof window !== 'undefined') {
        window.plyrFullscreenDebug = {
          enable: () => enableFullscreen(),
          disable: () => disableFullscreen(),
          toggle: () => toggleFullscreen(),
          status: () => ({ isFullscreen, plyrPlayer: !!plyrPlayer, plyrVideo: !!plyrVideo }),
          testPlay: () => handlePlayEvent()
        };
        console.log('🔧 调试接口已加载: plyrFullscreenDebug');
        console.log('   使用方法: plyrFullscreenDebug.enable() / .disable() / .toggle() / .testPlay()');
      }

    } else {
      console.log('⏳ 未检测到Plyr播放器，等待加载...');
      hideButton();
    }
  }

  // DOM变化观察器（用于动态加载的播放器）
  function setupMutationObserver() {
    const observer = new MutationObserver((mutations) => {
      // 检查是否有Plyr元素被添加
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1) { // 元素节点
            // 检查新增的节点或其子树中是否包含Plyr
            const hasPlyr = node.classList?.contains('plyr') ||
                           node.querySelector?.('.plyr');

            if (hasPlyr && !plyrPlayer) {
              console.log('🎉 检测到新加载的Plyr播放器');
              initialize();
              return;
            }
          }
        }
      }

      // 检查播放器是否被移除
      if (plyrPlayer && !document.contains(plyrPlayer)) {
        console.log('⚠️ Plyr播放器已被移除');
        removePlayListener();
        hideButton();
        plyrPlayer = null;
        plyrVideoWrapper = null;
        plyrVideo = null;
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return observer;
  }

  // ==================== 启动 ====================
  // 等待DOM加载完成
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initialize();
      setupMutationObserver();
    });
  } else {
    // DOM已加载完成
    initialize();
    setupMutationObserver();
  }

  // 页面卸载时清理
  window.addEventListener('beforeunload', () => {
    removePlayListener();
  });

})();
