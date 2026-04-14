document.addEventListener('DOMContentLoaded', function () {
  const timelineContainer = document.getElementById('timelineContainer');
  const timeline = document.getElementById('timeline');
  const cuisineNodes = document.querySelectorAll('.cuisine-node');

  let isDragging = false;
  let startPosition = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;
  let animationID;
  let autoScrollID;
  let isAutoScrolling = true;

  // 自动滚动速度（像素/秒）
  const scrollSpeed = 60;

  // 每个卡片的宽度（包括margin）
  const cardWidth = 200 + 80; // 200px宽度 + 80px左右margin

  // 设置时间轴位置
  function setSliderPosition() {
    timeline.style.transform = `translateX(${currentTranslate}px)`;
  }

  // 自动滚动函数
  function autoScroll() {
    if (!isAutoScrolling || isDragging) return;

    currentTranslate -= scrollSpeed / 60; // 每帧移动的距离

    // 检查是否滚动到了重复节点区域
    const timelineWidth = timeline.scrollWidth;
    const containerWidth = timelineContainer.clientWidth;

    // 当滚动到重复节点区域时，无缝跳转回起始位置
    if (currentTranslate <= -timelineWidth / 2) {
      currentTranslate += timelineWidth / 2;
      setSliderPosition();
    } else {
      setSliderPosition();
    }

    autoScrollID = requestAnimationFrame(autoScroll);
  }

  // 开始自动滚动
  function startAutoScroll() {
    if (!isAutoScrolling) {
      isAutoScrolling = true;
      autoScroll();
    }
  }

  // 停止自动滚动
  function stopAutoScroll() {
    isAutoScrolling = false;
    if (autoScrollID) {
      cancelAnimationFrame(autoScrollID);
    }
  }

  // 触摸/鼠标事件处理
  function startDrag(e) {
    isDragging = true;
    startPosition = getPositionX(e);
    timeline.style.transition = 'none';
    stopAutoScroll();
  }

  function drag(e) {
    if (isDragging) {
      const currentPosition = getPositionX(e);
      currentTranslate = prevTranslate + currentPosition - startPosition;
      setSliderPosition();
    }
  }

  function endDrag() {
    isDragging = false;

    const movedBy = currentTranslate - prevTranslate;

    // 如果移动距离很小，则视为点击
    if (Math.abs(movedBy) < 5) {
      startAutoScroll();
      return;
    }

    // 实现无限循环拖动的边界处理
    const timelineWidth = timeline.scrollWidth;

    // 当拖动到重复节点区域时，无缝跳转
    if (currentTranslate <= -timelineWidth / 2) {
      currentTranslate += timelineWidth / 2;
    } else if (currentTranslate > 0) {
      currentTranslate -= timelineWidth / 2;
    }

    prevTranslate = currentTranslate;
    timeline.style.transition = 'transform 0.3s ease-out';
    setSliderPosition();

    // 延迟后重新开始自动滚动
    setTimeout(startAutoScroll, 3000);
  }

  function getPositionX(e) {
    return e.type.includes('mouse') ? e.pageX : e.touches[0].clientX;
  }

  // 添加事件监听器
  timelineContainer.addEventListener('mousedown', startDrag);
  timelineContainer.addEventListener('touchstart', startDrag);

  timelineContainer.addEventListener('mousemove', drag);
  timelineContainer.addEventListener('touchmove', drag);

  timelineContainer.addEventListener('mouseup', endDrag);
  timelineContainer.addEventListener('touchend', endDrag);

  timelineContainer.addEventListener('mouseleave', endDrag);

  // 点击节点跳转
  timeline.addEventListener('click', function (e) {
    // 如果正在拖动，则不跳转
    if (isDragging) return;

    const node = e.target.closest('.cuisine-node');
    if (node) {
      const link = node.querySelector('.cuisine-link');
      if (link) {
        window.open(link.href, '_blank');
      }
    }
  });

  // 开始自动滚动
  startAutoScroll();
});
