// 核心逻辑文件 - 机械实训教学平台

// 用户管理模块
const UserManager = {
    // 初始化默认用户
    initDefaultUsers() {
        const defaultUsers = {
            teacher: [
                { username: 'teacher', password: '123456', name: '王老师', type: 'teacher' }
            ],
            student: [
                { username: 'student1', password: '123456', name: '张三', type: 'student' },
                { username: 'student2', password: '123456', name: '李四', type: 'student' }
            ]
        };
        
        // 检查是否已经初始化
        if (!localStorage.getItem('users_initialized')) {
            // 保存默认用户
            localStorage.setItem('users_teacher', JSON.stringify(defaultUsers.teacher));
            localStorage.setItem('users_student', JSON.stringify(defaultUsers.student));
            localStorage.setItem('users_initialized', 'true');
        }
    },
    
    // 获取所有用户
    getAllUsers() {
        this.initDefaultUsers();
        return {
            teacher: JSON.parse(localStorage.getItem('users_teacher') || '[]'),
            student: JSON.parse(localStorage.getItem('users_student') || '[]')
        };
    },
    
    // 验证用户
    validateUser(username, password, type) {
        const users = this.getAllUsers();
        const userList = users[type] || [];
        return userList.find(user => user.username === username && user.password === password);
    },
    
    // 添加用户
    addUser(userData) {
        const users = this.getAllUsers();
        const userList = users[userData.type];
        
        // 检查用户名是否已存在
        if (userList.find(user => user.username === userData.username)) {
            return false;
        }
        
        userList.push(userData);
        localStorage.setItem(`users_${userData.type}`, JSON.stringify(userList));
        return true;
    },
    
    // 更新用户
    updateUser(username, updates) {
        const users = this.getAllUsers();
        let updated = false;
        
        // 检查教师用户
        const teacherIndex = users.teacher.findIndex(user => user.username === username);
        if (teacherIndex > -1) {
            users.teacher[teacherIndex] = { ...users.teacher[teacherIndex], ...updates };
            localStorage.setItem('users_teacher', JSON.stringify(users.teacher));
            updated = true;
        }
        
        // 检查学生用户
        const studentIndex = users.student.findIndex(user => user.username === username);
        if (studentIndex > -1) {
            users.student[studentIndex] = { ...users.student[studentIndex], ...updates };
            localStorage.setItem('users_student', JSON.stringify(users.student));
            updated = true;
        }
        
        return updated;
    },
    
    // 删除用户
    deleteUser(username) {
        const users = this.getAllUsers();
        let deleted = false;
        
        // 检查教师用户
        const teacherIndex = users.teacher.findIndex(user => user.username === username);
        if (teacherIndex > -1) {
            users.teacher.splice(teacherIndex, 1);
            localStorage.setItem('users_teacher', JSON.stringify(users.teacher));
            deleted = true;
        }
        
        // 检查学生用户
        const studentIndex = users.student.findIndex(user => user.username === username);
        if (studentIndex > -1) {
            users.student.splice(studentIndex, 1);
            localStorage.setItem('users_student', JSON.stringify(users.student));
            
            // 清理相关数据
            localStorage.removeItem(`learningRecord_${username}`);
            localStorage.removeItem(`exerciseAnswers_${username}`);
            deleted = true;
        }
        
        return deleted;
    }
};

// 学习数据管理模块
const LearningData = {
    // 模块配置数据
    moduleConfigs: null,
    
    constructor() {
        this.loadModuleConfigs();
        if (!this.moduleConfigs) {
            this.moduleConfigs = {
                module1: {
                    title: "工程标准与规范",
                    knowledges: {
                        k1: { title: "机械制图国家标准", content: "介绍机械制图的基本规定、图纸幅面、比例、字体等国家标准要求。" },
                        k2: { title: "公差配合与技术测量", content: "讲解公差与配合的基本概念、标准公差等级、配合种类及其应用。" },
                        k3: { title: "零件技术要求标注", content: "详细说明表面粗糙度、形位公差、材料热处理等技术要求的标注方法。" },
                        k4: { title: "标准件与常用件", content: "介绍螺纹、键、销、滚动轴承等标准件的规定画法和标记。" },
                        k5: { title: "CAD/CAM技术规范", content: "讲解计算机辅助设计与制造的技术规范和应用流程。" }
                    },
                    exercises: {
                        e1: { title: "图纸幅面与比例应用", type: "single", options: ["A0", "A1", "A2", "A3"], answer: "A3", analysis: "根据国家标准，A3图纸幅面为420×297mm，适用于一般机械零件图。" },
                        e2: { title: "公差配合类型判断", type: "single", options: ["间隙配合", "过渡配合", "过盈配合", "不确定"], answer: "过渡配合", analysis: "H7/k6属于过渡配合，用于要求较高的定位配合。" },
                        e3: { title: "表面粗糙度标注", type: "multiple", options: ["Ra1.6", "Ra3.2", "Ra6.3", "Ra12.5"], answer: ["Ra1.6", "Ra3.2"], analysis: "重要配合表面通常要求Ra1.6或Ra3.2的表面粗糙度。" },
                        e4: { title: "螺纹标记识别", type: "single", options: ["M12×1.5-6H", "M12×1.5-6g", "M12×1.5-6h", "M12×1.5-6e"], answer: "M12×1.5-6H", analysis: "内螺纹公差带代号为大写字母，外螺纹为小写字母。" },
                        e5: { title: "形位公差符号识别", type: "single", options: ["平行度", "垂直度", "同轴度", "圆跳动"], answer: "同轴度", analysis: "符号◎表示同轴度公差，用于控制被测要素对基准轴线的同轴程度。" }
                    }
                },
                module2: {
                    title: "机械设计基础",
                    knowledges: {
                        k1: { title: "机械设计基本原理", content: "讲解机械设计的基本思想、设计步骤和设计方法。" },
                        k2: { title: "机械零件强度计算", content: "介绍机械零件的强度计算方法，包括静强度、疲劳强度等。" },
                        k3: { title: "齿轮传动设计", content: "详细讲解齿轮传动的设计计算、参数选择和强度校核。" },
                        k4: { title: "轴系零件设计", content: "介绍轴的结构设计、强度计算和轴承选择方法。" },
                        k5: { title: "联轴器与离合器", content: "讲解联轴器和离合器的类型、特点和选用原则。" }
                    },
                    exercises: {
                        e1: { title: "齿轮模数选择", type: "single", options: ["m=1", "m=2", "m=3", "m=4"], answer: "m=2", analysis: "模数m=2适用于中等载荷的齿轮传动。" },
                        e2: { title: "轴的材料选择", type: "single", options: ["45钢", "Q235", "HT200", "ZL102"], answer: "45钢", analysis: "45钢是最常用的轴类材料，调质处理后具有良好的综合力学性能。" },
                        e3: { title: "轴承类型选择", type: "multiple", options: ["深沟球轴承", "圆柱滚子轴承", "圆锥滚子轴承", "推力轴承"], answer: ["深沟球轴承", "圆柱滚子轴承"], analysis: "深沟球轴承适用于径向载荷，圆柱滚子轴承适用于重径向载荷。" },
                        e4: { title: "键连接类型", type: "single", options: ["平键", "半圆键", "楔键", "花键"], answer: "平键", analysis: "平键连接结构简单，装拆方便，应用最广泛。" },
                        e5: { title: "联轴器选择", type: "single", options: ["刚性联轴器", "弹性联轴器", "安全联轴器", "万向联轴器"], answer: "弹性联轴器", analysis: "弹性联轴器可以补偿两轴之间的偏移，缓冲减振。" }
                    }
                },
                module3: {
                    title: "机械制造加工技术",
                    knowledges: {
                        k1: { title: "金属切削加工基础", content: "介绍金属切削加工的基本概念、切削运动和切削用量。" },
                        k2: { title: "车削加工技术", content: "讲解车削加工的工艺特点、刀具选择和加工参数优化。" },
                        k3: { title: "铣削加工技术", content: "详细介绍铣削加工的类型、刀具和加工工艺。" },
                        k4: { title: "钻削与镗削加工", content: "讲解孔加工技术，包括钻孔、扩孔、铰孔和镗孔。" },
                        k5: { title: "数控加工编程", content: "介绍数控机床的编程基础和加工工艺。" }
                    },
                    exercises: {
                        e1: { title: "切削速度计算", type: "single", options: ["100m/min", "150m/min", "200m/min", "250m/min"], answer: "150m/min", analysis: "合理的切削速度可以提高加工效率和刀具寿命。" },
                        e2: { title: "刀具材料选择", type: "single", options: ["高速钢", "硬质合金", "陶瓷", "立方氮化硼"], answer: "硬质合金", analysis: "硬质合金刀具适用于高速切削，广泛应用于数控加工。" },
                        e3: { title: "铣刀类型选择", type: "multiple", options: ["立铣刀", "面铣刀", "键槽铣刀", "球头铣刀"], answer: ["立铣刀", "面铣刀"], analysis: "立铣刀用于加工沟槽，面铣刀用于加工平面。" },
                        e4: { title: "钻孔切削液选择", type: "single", options: ["水溶液", "乳化液", "切削油", "压缩空气"], answer: "乳化液", analysis: "乳化液具有良好的冷却和润滑性能，适用于一般钻孔加工。" },
                        e5: { title: "数控编程指令", type: "single", options: ["G00", "G01", "G02", "G03"], answer: "G01", analysis: "G01指令用于直线插补运动，是数控编程中最常用的指令之一。" }
                    }
                },
                module4: {
                    title: "装配工艺",
                    knowledges: {
                        k1: { title: "装配工艺基础", content: "介绍装配工艺的基本概念、装配精度和装配方法。" },
                        k2: { title: "装配尺寸链", content: "讲解装配尺寸链的建立、分析和计算方法。" },
                        k3: { title: "部件装配工艺", content: "详细介绍典型部件的装配工艺和装配顺序。" },
                        k4: { title: "总装配工艺", content: "讲解机械产品总装配的工艺过程和质量控制。" },
                        k5: { title: "装配质量检验", content: "介绍装配质量的检验方法和检验标准。" }
                    },
                    exercises: {
                        e1: { title: "装配方法选择", type: "single", options: ["完全互换法", "大数互换法", "分组装配法", "修配法"], answer: "完全互换法", analysis: "完全互换法适用于高精度、大批量生产。" },
                        e2: { title: "装配顺序原则", type: "single", options: ["先小后大", "先外后内", "先难后易", "先下后上"], answer: "先下后上", analysis: "装配顺序应遵循先下后上、先内后外、先难后易的原则。" },
                        e3: { title: "螺纹连接预紧", type: "multiple", options: ["提高连接刚度", "增加防松能力", "改善疲劳强度", "降低生产成本"], answer: ["提高连接刚度", "增加防松能力", "改善疲劳强度"], analysis: "适当的预紧力可以提高螺纹连接的可靠性。" },
                        e4: { title: "轴承装配方法", type: "single", options: ["热装法", "冷装法", "压入法", "敲击法"], answer: "热装法", analysis: "热装法适用于过盈配合的轴承装配，可以避免零件损伤。" },
                        e5: { title: "装配质量控制方法", type: "single", options: ["全检", "抽检", "免检", "视检"], answer: "抽检", analysis: "大批量生产中通常采用抽样检验的方法控制装配质量。" }
                    }
                }
            };
        }
    },
    
    // 获取所有模块配置
    getAllModuleConfigs() {
        if (!this.moduleConfigs) {
            this.constructor();
        }
        return this.moduleConfigs;
    },
    
    // 获取单个模块配置
    getModuleConfig(moduleId) {
        if (!this.moduleConfigs) {
            this.constructor();
        }
        return this.moduleConfigs[moduleId];
    },
    
    // 编辑知识点
    editKnowledge(moduleId, knowledgeId, updates) {
        if (this.moduleConfigs[moduleId] && this.moduleConfigs[moduleId].knowledges[knowledgeId]) {
            this.moduleConfigs[moduleId].knowledges[knowledgeId] = {
                ...this.moduleConfigs[moduleId].knowledges[knowledgeId],
                ...updates
            };
            this.saveModuleConfigs();
            return true;
        }
        return false;
    },
    
    // 添加知识点
    addKnowledge(moduleId, knowledge) {
        if (this.moduleConfigs[moduleId]) {
            const knowledgeId = 'k' + (Object.keys(this.moduleConfigs[moduleId].knowledges).length + 1);
            this.moduleConfigs[moduleId].knowledges[knowledgeId] = knowledge;
            this.saveModuleConfigs();
            return knowledgeId;
        }
        return null;
    },
    
    // 删除知识点
    deleteKnowledge(moduleId, knowledgeId) {
        if (this.moduleConfigs[moduleId] && this.moduleConfigs[moduleId].knowledges[knowledgeId]) {
            delete this.moduleConfigs[moduleId].knowledges[knowledgeId];
            this.saveModuleConfigs();
            
            // 清理学生的学习记录
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith('learningRecord_')) {
                    const record = JSON.parse(localStorage.getItem(key));
                    if (record.moduleProgress[moduleId]) {
                        const index = record.moduleProgress[moduleId].completedKnowledge.indexOf(knowledgeId);
                        if (index > -1) {
                            record.moduleProgress[moduleId].completedKnowledge.splice(index, 1);
                        }
                        localStorage.setItem(key, JSON.stringify(record));
                    }
                }
            });
            
            return true;
        }
        return false;
    },
    
    // 编辑练习题
    editExercise(moduleId, exerciseId, updates) {
        if (this.moduleConfigs[moduleId] && this.moduleConfigs[moduleId].exercises[exerciseId]) {
            this.moduleConfigs[moduleId].exercises[exerciseId] = {
                ...this.moduleConfigs[moduleId].exercises[exerciseId],
                ...updates
            };
            this.saveModuleConfigs();
            return true;
        }
        return false;
    },
    
    // 添加练习题
    addExercise(moduleId, exercise) {
        if (this.moduleConfigs[moduleId]) {
            const exerciseId = 'e' + (Object.keys(this.moduleConfigs[moduleId].exercises).length + 1);
            this.moduleConfigs[moduleId].exercises[exerciseId] = exercise;
            this.saveModuleConfigs();
            return exerciseId;
        }
        return null;
    },
    
    // 删除练习题
    deleteExercise(moduleId, exerciseId) {
        if (this.moduleConfigs[moduleId] && this.moduleConfigs[moduleId].exercises[exerciseId]) {
            delete this.moduleConfigs[moduleId].exercises[exerciseId];
            this.saveModuleConfigs();
            
            // 清理学生的学习记录
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith('learningRecord_')) {
                    const record = JSON.parse(localStorage.getItem(key));
                    if (record.moduleProgress[moduleId]) {
                        const index = record.moduleProgress[moduleId].completedExercises.findIndex(e => e.id === exerciseId);
                        if (index > -1) {
                            record.moduleProgress[moduleId].completedExercises.splice(index, 1);
                        }
                    }
                }
            });
            
            // 清理学生的练习答案
            keys.forEach(key => {
                if (key.startsWith('exerciseAnswers_')) {
                    const answers = JSON.parse(localStorage.getItem(key));
                    if (answers && answers.hasOwnProperty(exerciseId)) {
                        delete answers[exerciseId];
                        localStorage.setItem(key, JSON.stringify(answers));
                    }
                }
            });
            
            return true;
        }
        return false;
    },
    
    // 保存模块配置到localStorage
    saveModuleConfigs() {
        localStorage.setItem('moduleConfigs', JSON.stringify(this.moduleConfigs));
    },
    
    // 从localStorage加载模块配置
    loadModuleConfigs() {
        const saved = localStorage.getItem('moduleConfigs');
        if (saved) {
            this.moduleConfigs = JSON.parse(saved);
        }
    },
    
    // 获取学习记录
    getLearningRecord(username) {
        const record = JSON.parse(localStorage.getItem(`learningRecord_${username}`) || '{}');
        const allConfigs = this.getAllModuleConfigs();
        
        // 如果记录不存在，初始化学习记录
        if (!record.overallProgress) {
            const moduleProgress = {};
            
            // 为每个模块初始化进度
            Object.keys(allConfigs).forEach(moduleId => {
                moduleProgress[moduleId] = {
                    progress: 0,
                    completedKnowledge: [],
                    completedExercises: []
                };
            });
            
            return {
                overallProgress: 0,
                moduleProgress: moduleProgress
            };
        }
        
        return record;
    },
    
    // 更新学习记录
    updateLearningRecord(username, updates) {
        const record = this.getLearningRecord(username);
        const updatedRecord = { ...record, ...updates };
        
        // 重新计算总体进度
        let totalProgress = 0;
        let moduleCount = 0;
        
        Object.keys(updatedRecord.moduleProgress).forEach(moduleId => {
            const module = updatedRecord.moduleProgress[moduleId];
            const config = this.getModuleConfig(moduleId);
            
            if (config) {
                const totalItems = Object.keys(config.knowledges).length + Object.keys(config.exercises).length;
                const completedItems = module.completedKnowledge.length + module.completedExercises.length;
                
                module.progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
                totalProgress += module.progress;
                moduleCount++;
            }
        });
        
        updatedRecord.overallProgress = moduleCount > 0 ? Math.round(totalProgress / moduleCount) : 0;
        
        localStorage.setItem(`learningRecord_${username}`, JSON.stringify(updatedRecord));
        return updatedRecord;
    },
    
    // 标记知识点已学习
    markKnowledgeCompleted(username, moduleId, knowledgeId) {
        const record = this.getLearningRecord(username);
        
        if (!record.moduleProgress[moduleId]) {
            record.moduleProgress[moduleId] = {
                progress: 0,
                completedKnowledge: [],
                completedExercises: []
            };
        }
        
        if (!record.moduleProgress[moduleId].completedKnowledge.includes(knowledgeId)) {
            record.moduleProgress[moduleId].completedKnowledge.push(knowledgeId);
        }
        
        return this.updateLearningRecord(username, record);
    },
    
    // 标记练习已完成
    markExerciseCompleted(username, moduleId, exerciseId, score) {
        const record = this.getLearningRecord(username);
        
        if (!record.moduleProgress[moduleId]) {
            record.moduleProgress[moduleId] = {
                progress: 0,
                completedKnowledge: [],
                completedExercises: []
            };
        }
        
        // 检查是否已经完成过
        const existingIndex = record.moduleProgress[moduleId].completedExercises.findIndex(e => e.id === exerciseId);
        
        if (existingIndex > -1) {
            // 更新分数
            record.moduleProgress[moduleId].completedExercises[existingIndex].score = Math.max(record.moduleProgress[moduleId].completedExercises[existingIndex].score, score);
        } else {
            // 添加新记录
            record.moduleProgress[moduleId].completedExercises.push({
                id: exerciseId,
                score: score,
                timestamp: new Date().getTime()
            });
        }
        
        return this.updateLearningRecord(username, record);
    },
    
    // 保存练习答案
    saveExerciseAnswer(username, exerciseId, answer) {
        const answers = JSON.parse(localStorage.getItem(`exerciseAnswers_${username}`) || '{}');
        answers[exerciseId] = {
            answer: answer,
            timestamp: new Date().getTime()
        };
        localStorage.setItem(`exerciseAnswers_${username}`, JSON.stringify(answers));
        return answers;
    },
    
    // 获取练习答案
    getExerciseAnswer(username, exerciseId) {
        const answers = JSON.parse(localStorage.getItem(`exerciseAnswers_${username}`) || '{}');
        return answers[exerciseId] || null;
    },
    
    // 保存提醒消息
    saveReminder(username, content) {
        const reminders = JSON.parse(localStorage.getItem('reminders') || '{}');
        
        if (!reminders[username]) {
            reminders[username] = [];
        }
        
        reminders[username].push({
            content: content,
            timestamp: new Date().getTime(),
            read: false
        });
        
        localStorage.setItem('reminders', JSON.stringify(reminders));
        return reminders;
    },
    
    // 获取提醒消息
    getReminders(username) {
        const reminders = JSON.parse(localStorage.getItem('reminders') || '{}');
        return reminders[username] || [];
    },
    
    // 标记提醒已读
    markReminderAsRead(username, index) {
        const reminders = JSON.parse(localStorage.getItem('reminders') || '{}');
        
        if (reminders[username] && reminders[username][index]) {
            reminders[username][index].read = true;
            localStorage.setItem('reminders', JSON.stringify(reminders));
        }
        
        return reminders[username] || [];
    }
};

// 工具类
const Utils = {
    // 格式化日期时间
    formatDateTime(timestamp) {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    },
    
    // 计算学习时长
    calculateStudyTime(startTime, endTime) {
        const duration = endTime - startTime;
        const minutes = Math.floor(duration / 60000);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}小时${minutes % 60}分钟`;
        } else {
            return `${minutes}分钟`;
        }
    }
};

// 初始化LearningData
LearningData.constructor();