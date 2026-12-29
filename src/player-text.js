const pairs={
 expand:['展开播放器','Expand player'],fold:['收起播放器','Collapse player'],
 queue:['播放列表','Playlist'],close:['关闭','Close'],external:['在原平台打开','Open on music platform'],
 prev:['上一首','Previous track'],next:['下一首','Next track'],play:['播放','Play'],pause:['暂停','Pause'],
 cancel:['取消加载','Cancel loading'],seek:['进度','Seek'],volume:['音量','Volume'],mute:['静音','Mute'],unmute:['取消静音','Unmute'],
 mode:['播放模式','Playback mode'],loop:['列表循环','Repeat all'],shuffle:['随机播放','Shuffle'],one:['单曲循环','Repeat one'],
 library:['曲库','Library'],qq:['QQ 音乐','QQ Music'],netease:['网易云音乐','NetEase Cloud Music'],
 connecting:['正在连接 ','Connecting to '],origin:['收录于','Featured in '],
 failed:['当前选曲暂时无法播放，请重试、切换曲目或打开原平台。','This track is unavailable. Try again, choose another track or open the original platform.'],
 blocked:['浏览器暂停了播放，请关闭列表后再点一次播放。','Playback was blocked. Close the playlist and press Play again.'],
 lyrics:['歌词','Lyrics'],idle:['播放后显示歌词','Play a track to see lyrics'],waiting:['正在加载歌词…','Loading lyrics…'],
 missing:['暂无同步歌词','No synced lyrics available'],intro:['前奏','Intro'],unavailable:['歌词加载失败','Could not load lyrics.']
};
export const playerText=lang=>Object.fromEntries(Object.entries(pairs).map(([key,pair])=>[key,pair[lang==='en'?1:0]]));