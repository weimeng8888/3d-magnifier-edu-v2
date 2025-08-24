// 教学功能扩展模块
// Educational Features Enhancement Module

class EducationalFeatures {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        
        // 教学状态管理
        this.currentLesson = null;
        this.lessonProgress = 0;
        this.interactionHistory = [];
        
        // 标注系统
        this.annotations = [];
        this.labelRenderer = null;
        
        // 测量工具
        this.measurementTools = [];
        
        // 比较模式
        this.comparisonObjects = [];
        
        this.init();
    }

    init() {
        this.setupAnnotationSystem();
        this.createMeasurementTools();
        this.setupLessonSystem();
        this.createComparisonMode();
    }

    // 设置标注系统
    setupAnnotationSystem() {
        // 创建CSS2DRenderer用于HTML标注
        this.labelRenderer = new THREE.CSS2DRenderer();
        this.labelRenderer.setSize(window.innerWidth - 320, window.innerHeight);
        this.labelRenderer.domElement.style.position = 'absolute';
        this.labelRenderer.domElement.style.top = '0px';
        this.labelRenderer.domElement.style.pointerEvents = 'none';
        document.querySelector('.viewport').appendChild(this.labelRenderer.domElement);
    }

    // 创建3D标注
    createAnnotation(position, text, type = 'info') {
        const annotationDiv = document.createElement('div');
        annotationDiv.className = `annotation annotation-${type}`;
        annotationDiv.innerHTML = `
            <div class="annotation-content">
                <div class="annotation-icon">${this.getAnnotationIcon(type)}</div>
                <div class="annotation-text">${text}</div>
                <div class="annotation-arrow"></div>
            </div>
        `;

        const annotationLabel = new THREE.CSS2DObject(annotationDiv);
        annotationLabel.position.copy(position);

        this.annotations.push(annotationLabel);
        this.scene.add(annotationLabel);

        // 添加动画效果
        annotationDiv.style.opacity = '0';
        annotationDiv.style.transform = 'scale(0.5)';
        
        setTimeout(() => {
            annotationDiv.style.transition = 'all 0.3s ease';
            annotationDiv.style.opacity = '1';
            annotationDiv.style.transform = 'scale(1)';
        }, 100);

        return annotationLabel;
    }

    getAnnotationIcon(type) {
        const icons = {
            info: 'ℹ️',
            warning: '⚠️',
            tip: '💡',
            focus: '🎯',
            measure: '📏',
            physics: '⚡'
        };
        return icons[type] || 'ℹ️';
    }

    // 清除所有标注
    clearAnnotations() {
        this.annotations.forEach(annotation => {
            this.scene.remove(annotation);
        });
        this.annotations = [];
    }

    // 设置课程系统
    setupLessonSystem() {
        this.lessons = {
            'basic-structure': {
                title: '认识放大镜的基本结构',
                steps: [
                    {
                        title: '观察整体外观',
                        action: () => this.showOverallStructure(),
                        description: '放大镜主要由三个部分组成：镜片、镜框和手柄'
                    },
                    {
                        title: '了解镜片',
                        action: () => this.focusOnLens(),
                        description: '镜片是放大镜的核心，它是一个透明的凸透镜'
                    },
                    {
                        title: '认识镜框',
                        action: () => this.focusOnFrame(),
                        description: '镜框用来固定和保护镜片'
                    },
                    {
                        title: '观察手柄',
                        action: () => this.focusOnHandle(),
                        description: '手柄让我们能够方便地握持放大镜'
                    }
                ]
            },
            'optical-principles': {
                title: '探索光学原理',
                steps: [
                    {
                        title: '光线传播',
                        action: () => this.demonstrateRayPropagation(),
                        description: '光以直线传播，遇到透镜会发生折射'
                    },
                    {
                        title: '凸透镜聚焦',
                        action: () => this.showFocusing(),
                        description: '平行光线经过凸透镜后会聚焦在焦点'
                    },
                    {
                        title: '成像原理',
                        action: () => this.demonstrateImageFormation(),
                        description: '物体在不同位置会形成不同的像'
                    },
                    {
                        title: '放大效果',
                        action: () => this.showMagnification(),
                        description: '当物体位于焦点以内时，形成放大的虚像'
                    }
                ]
            },
            'interactive-exploration': {
                title: '互动探索',
                steps: [
                    {
                        title: '拆解组装',
                        action: () => this.guideDisassembly(),
                        description: '通过拆解了解各部件的关系'
                    },
                    {
                        title: '参数调节',
                        action: () => this.guideParameterAdjustment(),
                        description: '调节焦距和放大倍数观察变化'
                    },
                    {
                        title: '视角切换',
                        action: () => this.guideViewChange(),
                        description: '从不同角度观察放大镜'
                    }
                ]
            }
        };
    }

    // 开始课程
    startLesson(lessonId) {
        if (!this.lessons[lessonId]) {
            console.warn(`课程 ${lessonId} 不存在`);
            return;
        }

        this.currentLesson = this.lessons[lessonId];
        this.lessonProgress = 0;
        this.showLessonUI();
        this.executeCurrentStep();
    }

    // 显示课程UI
    showLessonUI() {
        // 创建课程进度指示器
        const lessonUI = document.createElement('div');
        lessonUI.className = 'lesson-ui';
        lessonUI.innerHTML = `
            <div class="lesson-header">
                <h3>${this.currentLesson.title}</h3>
                <div class="lesson-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 0%"></div>
                    </div>
                    <span class="step-counter">1 / ${this.currentLesson.steps.length}</span>
                </div>
            </div>
            <div class="lesson-content">
                <h4 class="step-title"></h4>
                <p class="step-description"></p>
                <div class="lesson-controls">
                    <button class="btn btn-secondary" id="prevStep" disabled>上一步</button>
                    <button class="btn btn-primary" id="nextStep">下一步</button>
                    <button class="btn btn-warning" id="exitLesson">退出课程</button>
                </div>
            </div>
        `;

        // 添加到控制面板
        const controlPanel = document.querySelector('.control-panel');
        const existingLessonUI = controlPanel.querySelector('.lesson-ui');
        if (existingLessonUI) {
            existingLessonUI.remove();
        }
        controlPanel.insertBefore(lessonUI, controlPanel.firstChild);

        // 绑定事件
        this.bindLessonEvents();
    }

    // 绑定课程事件
    bindLessonEvents() {
        document.getElementById('nextStep').addEventListener('click', () => this.nextStep());
        document.getElementById('prevStep').addEventListener('click', () => this.prevStep());
        document.getElementById('exitLesson').addEventListener('click', () => this.exitLesson());
    }

    // 执行当前步骤
    executeCurrentStep() {
        const step = this.currentLesson.steps[this.lessonProgress];
        if (!step) return;

        // 更新UI
        document.querySelector('.step-title').textContent = step.title;
        document.querySelector('.step-description').textContent = step.description;
        
        const progress = ((this.lessonProgress + 1) / this.currentLesson.steps.length) * 100;
        document.querySelector('.progress-fill').style.width = `${progress}%`;
        document.querySelector('.step-counter').textContent = 
            `${this.lessonProgress + 1} / ${this.currentLesson.steps.length}`;

        // 更新按钮状态
        document.getElementById('prevStep').disabled = this.lessonProgress === 0;
        document.getElementById('nextStep').disabled = 
            this.lessonProgress === this.currentLesson.steps.length - 1;

        // 执行步骤动作
        step.action();

        // 记录交互历史
        this.interactionHistory.push({
            lesson: this.currentLesson.title,
            step: step.title,
            timestamp: Date.now()
        });
    }

    // 下一步
    nextStep() {
        if (this.lessonProgress < this.currentLesson.steps.length - 1) {
            this.lessonProgress++;
            this.executeCurrentStep();
        }
    }

    // 上一步
    prevStep() {
        if (this.lessonProgress > 0) {
            this.lessonProgress--;
            this.executeCurrentStep();
        }
    }

    // 退出课程
    exitLesson() {
        this.currentLesson = null;
        this.lessonProgress = 0;
        this.clearAnnotations();
        
        const lessonUI = document.querySelector('.lesson-ui');
        if (lessonUI) {
            lessonUI.remove();
        }

        // 重置视角
        this.resetView();
    }

    // 课程步骤实现
    showOverallStructure() {
        this.clearAnnotations();
        this.resetView();
        
        setTimeout(() => {
            this.createAnnotation(new THREE.Vector3(0, 1, 0), '镜片：透明凸透镜', 'focus');
            this.createAnnotation(new THREE.Vector3(-1.8, 0, 0), '镜框：固定镜片', 'info');
            this.createAnnotation(new THREE.Vector3(0, -2.5, 0), '手柄：便于握持', 'tip');
        }, 500);
    }

    focusOnLens() {
        this.clearAnnotations();
        
        // 聚焦到镜片
        new TWEEN.Tween(this.camera.position)
            .to({ x: 0, y: 0, z: 3 }, 1000)
            .start();

        setTimeout(() => {
            this.createAnnotation(new THREE.Vector3(0, 0.5, 0), '凸透镜中间厚，边缘薄', 'physics');
            this.createAnnotation(new THREE.Vector3(1.2, 0, 0), '透明材质，通常是玻璃', 'info');
        }, 1200);
    }

    focusOnFrame() {
        this.clearAnnotations();
        
        new TWEEN.Tween(this.camera.position)
            .to({ x: -3, y: 0, z: 1 }, 1000)
            .start();

        setTimeout(() => {
            this.createAnnotation(new THREE.Vector3(-1.6, 0.5, 0), '金属或塑料材质', 'info');
            this.createAnnotation(new THREE.Vector3(-1.6, -0.5, 0), '保护镜片不受损', 'tip');
        }, 1200);
    }

    focusOnHandle() {
        this.clearAnnotations();
        
        new TWEEN.Tween(this.camera.position)
            .to({ x: 2, y: -2, z: 2 }, 1000)
            .start();

        setTimeout(() => {
            this.createAnnotation(new THREE.Vector3(0, -2, 0), '防滑纹理设计', 'tip');
            this.createAnnotation(new THREE.Vector3(0, -3.5, 0), '人体工学握持', 'info');
        }, 1200);
    }

    demonstrateRayPropagation() {
        this.clearAnnotations();
        this.resetView();
        
        // 显示光线
        this.showRays();
        
        setTimeout(() => {
            this.createAnnotation(new THREE.Vector3(-3, 1, 0), '平行入射光线', 'physics');
            this.createAnnotation(new THREE.Vector3(2, 0.5, 0), '折射后的光线', 'physics');
            this.createAnnotation(new THREE.Vector3(3, 0, 0), '焦点位置', 'focus');
        }, 1000);
    }

    showFocusing() {
        this.clearAnnotations();
        this.demonstrateRayPropagation();
        
        setTimeout(() => {
            // 添加焦点标记
            const focusGeometry = new THREE.SphereGeometry(0.1, 16, 16);
            const focusMaterial = new THREE.MeshBasicMaterial({ 
                color: 0xff0000,
                emissive: 0xff0000,
                emissiveIntensity: 0.5
            });
            const focusPoint = new THREE.Mesh(focusGeometry, focusMaterial);
            focusPoint.position.set(3, 0, 0);
            focusPoint.name = 'focusPoint';
            this.scene.add(focusPoint);

            this.createAnnotation(new THREE.Vector3(3, 0.3, 0), '焦点：光线汇聚处', 'focus');
        }, 1500);
    }

    demonstrateImageFormation() {
        this.clearAnnotations();
        this.showFocusing();
        
        setTimeout(() => {
            // 创建虚拟物体
            const objectGeometry = new THREE.ConeGeometry(0.2, 0.8, 8);
            const objectMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
            const virtualObject = new THREE.Mesh(objectGeometry, objectMaterial);
            virtualObject.position.set(-1, 0, 0);
            virtualObject.name = 'virtualObject';
            this.scene.add(virtualObject);

            // 创建放大的像
            const imageGeometry = new THREE.ConeGeometry(0.4, 1.6, 8);
            const imageMaterial = new THREE.MeshBasicMaterial({ 
                color: 0x00ff00,
                transparent: true,
                opacity: 0.5
            });
            const virtualImage = new THREE.Mesh(imageGeometry, imageMaterial);
            virtualImage.position.set(-2, 0, 0);
            virtualImage.name = 'virtualImage';
            this.scene.add(virtualImage);

            this.createAnnotation(new THREE.Vector3(-1, 1, 0), '物体（在焦点内）', 'info');
            this.createAnnotation(new THREE.Vector3(-2, 1.5, 0), '放大的虚像', 'tip');
        }, 2000);
    }

    showMagnification() {
        this.demonstrateImageFormation();
        
        setTimeout(() => {
            this.createAnnotation(new THREE.Vector3(0, -1.5, 0), '虚像比实物大', 'physics');
            this.createAnnotation(new THREE.Vector3(0, -2, 0), '虚像是正立的', 'physics');
        }, 1000);
    }

    // 创建测量工具
    createMeasurementTools() {
        this.measurementTools = {
            ruler: this.createRuler(),
            protractor: this.createProtractor(),
            caliper: this.createCaliper()
        };
    }

    createRuler() {
        const rulerGroup = new THREE.Group();
        
        // 刻度尺主体
        const rulerGeometry = new THREE.BoxGeometry(6, 0.1, 0.5);
        const rulerMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });
        const ruler = new THREE.Mesh(rulerGeometry, rulerMaterial);
        rulerGroup.add(ruler);

        // 添加刻度
        for (let i = 0; i <= 60; i++) {
            const markGeometry = new THREE.BoxGeometry(0.02, 0.2, 0.02);
            const markMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
            const mark = new THREE.Mesh(markGeometry, markMaterial);
            mark.position.x = (i - 30) * 0.1;
            mark.position.y = 0.15;
            rulerGroup.add(mark);

            // 每厘米添加数字标记
            if (i % 10 === 0) {
                mark.scale.y = 1.5;
            }
        }

        rulerGroup.visible = false;
        rulerGroup.name = 'ruler';
        this.scene.add(rulerGroup);
        
        return rulerGroup;
    }

    createProtractor() {
        const protractorGroup = new THREE.Group();
        
        // 量角器主体
        const protractorGeometry = new THREE.RingGeometry(2, 2.2, 0, Math.PI, 180);
        const protractorMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const protractor = new THREE.Mesh(protractorGeometry, protractorMaterial);
        protractor.rotation.x = -Math.PI / 2;
        protractorGroup.add(protractor);

        // 添加角度标记
        for (let i = 0; i <= 180; i += 10) {
            const angle = (i * Math.PI) / 180;
            const markGeometry = new THREE.BoxGeometry(0.02, 0.1, 0.02);
            const markMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
            const mark = new THREE.Mesh(markGeometry, markMaterial);
            mark.position.x = Math.cos(angle) * 2.1;
            mark.position.z = Math.sin(angle) * 2.1;
            protractorGroup.add(mark);
        }

        protractorGroup.visible = false;
        protractorGroup.name = 'protractor';
        this.scene.add(protractorGroup);
        
        return protractorGroup;
    }

    createCaliper() {
        const caliperGroup = new THREE.Group();
        
        // 卡尺主体（简化版）
        const jawGeometry = new THREE.BoxGeometry(0.1, 2, 0.1);
        const jawMaterial = new THREE.MeshBasicMaterial({ color: 0x888888 });
        
        const leftJaw = new THREE.Mesh(jawGeometry, jawMaterial);
        leftJaw.position.x = -1;
        caliperGroup.add(leftJaw);
        
        const rightJaw = new THREE.Mesh(jawGeometry, jawMaterial);
        rightJaw.position.x = 1;
        caliperGroup.add(rightJaw);

        caliperGroup.visible = false;
        caliperGroup.name = 'caliper';
        this.scene.add(caliperGroup);
        
        return caliperGroup;
    }

    // 显示/隐藏测量工具
    toggleMeasurementTool(toolName) {
        const tool = this.measurementTools[toolName];
        if (tool) {
            tool.visible = !tool.visible;
            
            if (tool.visible) {
                this.createAnnotation(
                    tool.position.clone().add(new THREE.Vector3(0, 1, 0)),
                    `${toolName === 'ruler' ? '刻度尺' : toolName === 'protractor' ? '量角器' : '卡尺'}已激活`,
                    'measure'
                );
            }
        }
    }

    // 创建比较模式
    createComparisonMode() {
        this.comparisonTypes = {
            'convex-vs-concave': {
                title: '凸透镜 vs 凹透镜',
                objects: [
                    { type: 'convex', position: { x: -2, y: 0, z: 0 } },
                    { type: 'concave', position: { x: 2, y: 0, z: 0 } }
                ]
            },
            'different-focal-lengths': {
                title: '不同焦距的凸透镜',
                objects: [
                    { type: 'short-focal', position: { x: -2, y: 0, z: 0 } },
                    { type: 'long-focal', position: { x: 2, y: 0, z: 0 } }
                ]
            }
        };
    }

    // 启动比较模式
    startComparison(comparisonType) {
        if (!this.comparisonTypes[comparisonType]) return;

        this.clearAnnotations();
        this.clearComparisonObjects();

        const comparison = this.comparisonTypes[comparisonType];
        
        comparison.objects.forEach((obj, index) => {
            const comparisonObject = this.createComparisonObject(obj.type);
            comparisonObject.position.set(obj.position.x, obj.position.y, obj.position.z);
            this.scene.add(comparisonObject);
            this.comparisonObjects.push(comparisonObject);

            // 添加标注
            setTimeout(() => {
                this.createAnnotation(
                    new THREE.Vector3(obj.position.x, obj.position.y + 1, obj.position.z),
                    this.getComparisonObjectDescription(obj.type),
                    'info'
                );
            }, index * 500);
        });

        // 添加对比说明
        setTimeout(() => {
            this.createAnnotation(
                new THREE.Vector3(0, -2, 0),
                comparison.title,
                'tip'
            );
        }, 1000);
    }

    createComparisonObject(type) {
        const group = new THREE.Group();
        
        switch (type) {
            case 'convex':
                // 凸透镜
                const convexGeometry = new THREE.CylinderGeometry(1, 1, 0.2, 32);
                const convexMaterial = new THREE.MeshPhysicalMaterial({
                    color: 0x87CEEB,
                    transparent: true,
                    opacity: 0.6
                });
                group.add(new THREE.Mesh(convexGeometry, convexMaterial));
                break;
                
            case 'concave':
                // 凹透镜（简化表示）
                const concaveGeometry = new THREE.CylinderGeometry(1, 1, 0.1, 32);
                const concaveMaterial = new THREE.MeshPhysicalMaterial({
                    color: 0xffb6c1,
                    transparent: true,
                    opacity: 0.6
                });
                group.add(new THREE.Mesh(concaveGeometry, concaveMaterial));
                break;
                
            case 'short-focal':
                // 短焦距凸透镜（较厚）
                const shortGeometry = new THREE.CylinderGeometry(1, 1, 0.3, 32);
                const shortMaterial = new THREE.MeshPhysicalMaterial({
                    color: 0x90EE90,
                    transparent: true,
                    opacity: 0.6
                });
                group.add(new THREE.Mesh(shortGeometry, shortMaterial));
                break;
                
            case 'long-focal':
                // 长焦距凸透镜（较薄）
                const longGeometry = new THREE.CylinderGeometry(1, 1, 0.1, 32);
                const longMaterial = new THREE.MeshPhysicalMaterial({
                    color: 0xFFE4B5,
                    transparent: true,
                    opacity: 0.6
                });
                group.add(new THREE.Mesh(longGeometry, longMaterial));
                break;
        }
        
        group.name = `comparison-${type}`;
        return group;
    }

    getComparisonObjectDescription(type) {
        const descriptions = {
            'convex': '凸透镜：会聚光线',
            'concave': '凹透镜：发散光线',
            'short-focal': '短焦距：厚透镜',
            'long-focal': '长焦距：薄透镜'
        };
        return descriptions[type] || '';
    }

    clearComparisonObjects() {
        this.comparisonObjects.forEach(obj => {
            this.scene.remove(obj);
        });
        this.comparisonObjects = [];
    }

    // 生成学习报告
    generateLearningReport() {
        const report = {
            timestamp: new Date().toISOString(),
            totalInteractions: this.interactionHistory.length,
            lessonsCompleted: this.getLessonsCompleted(),
            timeSpent: this.calculateTimeSpent(),
            interactions: this.interactionHistory
        };

        return report;
    }

    getLessonsCompleted() {
        const completedLessons = new Set();
        this.interactionHistory.forEach(interaction => {
            if (interaction.lesson) {
                completedLessons.add(interaction.lesson);
            }
        });
        return Array.from(completedLessons);
    }

    calculateTimeSpent() {
        if (this.interactionHistory.length < 2) return 0;
        
        const firstInteraction = this.interactionHistory[0].timestamp;
        const lastInteraction = this.interactionHistory[this.interactionHistory.length - 1].timestamp;
        
        return Math.round((lastInteraction - firstInteraction) / 1000); // 秒
    }

    // 更新渲染（用于CSS2D标注）
    render() {
        if (this.labelRenderer) {
            this.labelRenderer.render(this.scene, this.camera);
        }
    }

    // 窗口大小调整
    onWindowResize() {
        if (this.labelRenderer) {
            this.labelRenderer.setSize(window.innerWidth - 320, window.innerHeight);
        }
    }

    // 清理资源
    dispose() {
        this.clearAnnotations();
        this.clearComparisonObjects();
        
        if (this.labelRenderer && this.labelRenderer.domElement.parentNode) {
            this.labelRenderer.domElement.parentNode.removeChild(this.labelRenderer.domElement);
        }
    }
}

// 在全局作用域中暴露类
if (typeof window !== 'undefined') {
    window.EducationalFeatures = EducationalFeatures;
}

// CSS样式（添加到head中）
const educationalCSS = `
<style>
.annotation {
    font-family: 'Microsoft YaHei', Arial, sans-serif;
    pointer-events: none;
    user-select: none;
}

.annotation-content {
    background: rgba(255, 255, 255, 0.95);
    border: 2px solid #ff6b6b;
    border-radius: 15px;
    padding: 10px 15px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    position: relative;
    min-width: 120px;
    text-align: center;
    backdrop-filter: blur(10px);
}

.annotation-info .annotation-content {
    border-color: #4ecdc4;
}

.annotation-tip .annotation-content {
    border-color: #ffa500;
}

.annotation-focus .annotation-content {
    border-color: #ff1493;
    background: rgba(255, 20, 147, 0.1);
}

.annotation-measure .annotation-content {
    border-color: #32cd32;
}

.annotation-physics .annotation-content {
    border-color: #9370db;
    background: rgba(147, 112, 219, 0.1);
}

.annotation-icon {
    font-size: 20px;
    margin-bottom: 5px;
}

.annotation-text {
    font-size: 14px;
    font-weight: bold;
    color: #333;
    line-height: 1.3;
}

.annotation-arrow {
    position: absolute;
    bottom: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-top: 10px solid #ff6b6b;
}

.lesson-ui {
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    padding: 20px;
    border-radius: 15px;
    margin-bottom: 20px;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.lesson-header h3 {
    margin: 0 0 15px 0;
    font-size: 18px;
    text-align: center;
}

.lesson-progress {
    display: flex;
    align-items: center;
    gap: 10px;
}

.progress-bar {
    flex: 1;
    height: 8px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #ff6b6b, #ffa500);
    border-radius: 4px;
    transition: width 0.3s ease;
}

.step-counter {
    font-size: 12px;
    font-weight: bold;
}

.lesson-content {
    margin-top: 15px;
}

.step-title {
    font-size: 16px;
    font-weight: bold;
    margin: 0 0 10px 0;
    color: #fff;
}

.step-description {
    font-size: 14px;
    line-height: 1.5;
    margin: 0 0 15px 0;
    color: rgba(255, 255, 255, 0.9);
}

.lesson-controls {
    display: flex;
    gap: 8px;
}

.lesson-controls .btn {
    flex: 1;
    padding: 8px 12px;
    font-size: 12px;
}
</style>`;

// 将CSS添加到页面
if (typeof document !== 'undefined') {
    document.head.insertAdjacentHTML('beforeend', educationalCSS);
}

