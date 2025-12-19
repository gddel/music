// 音乐播放器类
class MusicPlayer {
    constructor() {
        // 初始化播放器元素
        this.audio = document.getElementById('audio-player');
        this.playBtn = document.getElementById('play-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.progressBar = document.getElementById('progress-bar');
        this.currentVolume = document.getElementById('volume-slider');
        this.volumeBtn = document.getElementById('volume-btn');
        this.currentTimeEl = document.getElementById('current-time');
        this.totalTimeEl = document.getElementById('total-time');
        this.songTitleEl = document.getElementById('song-title');
        this.songArtistEl = document.getElementById('song-artist');
        this.albumArtEl = document.getElementById('album-art');
        this.playlistEl = document.getElementById('playlist');

        // 播放列表数据（本地素材）
        this.playlist = [
            {
                title: '他不懂',
                artist: '张杰',
                src: 'zuoye2/yinyue\'/M500000v1dkh0kqhmx.mp3',
                cover: 'zuoye2/tupian/zj.jpg'
            },
            {
                title: '勿忘心安',
                artist: '张杰',
                src: 'zuoye2/yinyue\'/M5000011pieY4OYv0n.mp3',
                cover: 'zuoye2/tupian/zj3.jpg'
            },
            {
                title: '逆战',
                artist: '张杰',
                src: 'zuoye2/yinyue\'/M500001v1VPh1nN2f3.mp3',
                cover: 'zuoye2/tupian/zj4.jpg'
            },
            {
                title: '着魔',
                artist: '张杰',
                src: 'zuoye2/yinyue\'/M500003K9MtN1x3Yrp.mp3',
                cover: 'zuoye2/tupian/zj5.jpg'
            },
            {
                title: '这就是爱',
                artist: '张杰',
                src: 'zuoye2/yinyue\'/M5000049TMl916vx1p.mp3',
                cover: 'zuoye2/tupian/cj2.jpg'
            }
        ];

        // 当前播放索引
        this.currentIndex = 0;
        // 是否正在播放
        this.isPlaying = false;
        // 音量状态
        this.isMuted = false;
        this.previousVolume = 0.7;

        // 初始化播放器
        this.init();
    }

    // 初始化播放器
    init() {
        // 加载第一首歌曲
        this.loadSong(this.currentIndex);
        // 创建播放列表
        this.createPlaylist();
        // 添加事件监听器
        this.addEventListeners();
    }

    // 加载歌曲
    loadSong(index) {
        const song = this.playlist[index];
        this.audio.src = song.src;
        this.songTitleEl.textContent = song.title;
        this.songArtistEl.textContent = song.artist;
        
        // 添加专辑封面加载状态
        this.albumArtEl.classList.add('loading');
        this.albumArtEl.onload = () => {
            this.albumArtEl.classList.remove('loading');
        };
        this.albumArtEl.onerror = () => {
            this.albumArtEl.classList.remove('loading');
            this.albumArtEl.src = 'https://via.placeholder.com/200/333333/ffffff?text=No+Cover';
        };
        this.albumArtEl.src = song.cover;
        
        // 更新播放列表选中状态
        this.updatePlaylistSelection();
    }

    // 创建播放列表
    createPlaylist() {
        this.playlistEl.innerHTML = '';
        
        this.playlist.forEach((song, index) => {
            const li = document.createElement('li');
            // 创建音频元素获取时长
            const audio = new Audio(song.src);
            let duration = '0:00';
            
            audio.addEventListener('loadedmetadata', () => {
                duration = this.formatTime(audio.duration);
                li.querySelector('.song-duration').textContent = duration;
            });
            
            li.innerHTML = `
                <div class="song-name">
                    <strong>${song.title}</strong>
                    <small>${song.artist}</small>
                </div>
                <span class="song-duration">${duration}</span>
            `;
            li.addEventListener('click', () => {
                this.currentIndex = index;
                this.loadSong(index);
                this.play();
            });
            this.playlistEl.appendChild(li);
        });
    }

    // 更新播放列表选中状态
    updatePlaylistSelection() {
        const items = this.playlistEl.querySelectorAll('li');
        items.forEach((item, index) => {
            item.classList.remove('active');
            if (index === this.currentIndex) {
                item.classList.add('active');
            }
        });
    }

    // 播放歌曲
    play() {
        this.isPlaying = true;
        this.playBtn.innerHTML = `
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
            </svg>
        `;
        this.audio.play();
    }

    // 暂停歌曲
    pause() {
        this.isPlaying = false;
        this.playBtn.innerHTML = `
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
        `;
        this.audio.pause();
    }

    // 播放/暂停切换
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    // 上一首
    prevSong() {
        this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
        this.loadSong(this.currentIndex);
        this.play();
    }

    // 下一首
    nextSong() {
        this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
        this.loadSong(this.currentIndex);
        this.play();
    }

    // 更新进度条
    updateProgress(e) {
        const { duration, currentTime } = e.srcElement;
        const progressPercent = duration ? (currentTime / duration) * 100 : 0;
        this.progressBar.value = progressPercent;

        // 更新时间显示
        this.currentTimeEl.textContent = this.formatTime(currentTime);
        if (duration && (!this.totalTimeEl.textContent || this.totalTimeEl.textContent === '0:00')) {
            this.totalTimeEl.textContent = this.formatTime(duration);
        }
    }

    // 设置进度
    setProgress(e) {
        const width = this.progressBar.clientWidth;
        const clickX = e.offsetX;
        const duration = this.audio.duration;
        if (duration) {
            const newTime = (clickX / width) * duration;
            this.audio.currentTime = newTime;
            this.progressBar.value = (newTime / duration) * 100;
        }
    }

    // 格式化时间（秒 -> mm:ss）
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    // 设置音量
    setVolume(e) {
        const volume = e.target.value / 100;
        this.audio.volume = volume;
        this.previousVolume = volume;
        
        // 更新音量图标
        this.updateVolumeIcon();
    }

    // 切换静音
    toggleMute() {
        if (this.isMuted) {
            // 取消静音
            this.audio.volume = this.previousVolume;
            this.currentVolume.value = this.previousVolume * 100;
            this.isMuted = false;
        } else {
            // 静音
            this.previousVolume = this.audio.volume;
            this.audio.volume = 0;
            this.currentVolume.value = 0;
            this.isMuted = true;
        }
        
        // 更新音量图标
        this.updateVolumeIcon();
    }

    // 更新音量图标
    updateVolumeIcon() {
        const volume = this.audio.volume;
        let icon = '';
        
        if (this.isMuted || volume === 0) {
            icon = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>';
        } else if (volume < 0.5) {
            icon = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="15" y1="12" x2="21" y2="12"></line>';
        } else {
            icon = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>';
        }
        
        this.volumeBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${icon}</svg>`;
    }

    // 歌曲播放结束时自动播放下一首
    handleEnded() {
        this.nextSong();
    }

    // 添加事件监听器
    addEventListeners() {
        // 播放/暂停按钮
        this.playBtn.addEventListener('click', () => this.togglePlay());
        
        // 上一首/下一首按钮
        this.prevBtn.addEventListener('click', () => this.prevSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        
        // 音频事件
        this.audio.addEventListener('timeupdate', (e) => this.updateProgress(e));
        this.audio.addEventListener('ended', () => this.handleEnded());
        this.audio.addEventListener('loadedmetadata', () => {
            this.totalTimeEl.textContent = this.formatTime(this.audio.duration);
        });
        
        // 进度条事件
        this.progressBar.addEventListener('click', (e) => this.setProgress(e));
        
        // 音量控制
        this.currentVolume.addEventListener('input', (e) => this.setVolume(e));
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        
        // 初始化音量
        this.audio.volume = this.currentVolume.value / 100;
        this.updateVolumeIcon();
    }
}

// 页面加载完成后初始化播放器
document.addEventListener('DOMContentLoaded', () => {
    // 创建并初始化音乐播放器实例
    const player = new MusicPlayer();
    
    // 暴露播放器实例到全局（方便调试）
    window.musicPlayer = player;
});

// 页面可见性变化时的处理（可选，优化用户体验）
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 页面隐藏时可以选择暂停或继续播放
        // 这里保持默认行为
    } else {
        // 页面显示时可以更新状态
    }
});