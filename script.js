   document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const searchInput = document.getElementById('search-input');
            const searchBtn = document.getElementById('search-btn');
            const resultsContainer = document.getElementById('results');
            const currentTrackImg = document.getElementById('current-track-img');
            const currentTrackTitle = document.getElementById('current-track-title');
            const currentTrackArtist = document.getElementById('current-track-artist');
            const playPauseBtn = document.getElementById('play-pause-btn');
            const prevBtn = document.getElementById('prev-btn');
            const nextBtn = document.getElementById('next-btn');
            const progressBar = document.getElementById('progress-bar');
            const progress = document.getElementById('progress');
            const currentTimeEl = document.getElementById('current-time');
            const durationEl = document.getElementById('duration');
            const volumeSlider = document.getElementById('volume-slider');
            const playlistItems = document.getElementById('playlist-items');
            
            // Audio context
            const audio = new Audio();
            let isPlaying = false;
            let currentTrackIndex = 0;
            let tracks = [];
            
            // Format time for display
            function formatTime(seconds) {
                const mins = Math.floor(seconds / 60);
                const secs = Math.floor(seconds % 60);
                return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
            }
            
            // Update progress bar
            function updateProgress() {
                if (audio.duration) {
                    const progressPercent = (audio.currentTime / audio.duration) * 100;
                    progress.style.width = `${progressPercent}%`;
                    currentTimeEl.textContent = formatTime(audio.currentTime);
                    durationEl.textContent = formatTime(audio.duration);
                }
            }
            
            // Set progress bar on click
            function setProgress(e) {
                const width = this.clientWidth;
                const clickX = e.offsetX;
                const duration = audio.duration;
                audio.currentTime = (clickX / width) * duration;
            }
            
            // Play track
            function playTrack(index) {
                if (tracks.length === 0) return;
                
                currentTrackIndex = index;
                const track = tracks[index];
                
                currentTrackImg.src = track.album.cover_medium;
                currentTrackTitle.textContent = track.title;
                currentTrackArtist.textContent = track.artist.name;
                
                audio.src = track.preview;
                audio.play();
                isPlaying = true;
                playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
                
                // Highlight current track in playlist
                const allPlaylistItems = document.querySelectorAll('.playlist-item');
                allPlaylistItems.forEach(item => item.classList.remove('active'));
                if (allPlaylistItems[index]) {
                    allPlaylistItems[index].classList.add('active');
                }
            }
            
            // Toggle play/pause
            function togglePlayPause() {
                if (tracks.length === 0) return;
                
                if (isPlaying) {
                    audio.pause();
                    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
                } else {
                    audio.play();
                    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
                }
                isPlaying = !isPlaying;
            }
            
            // Previous track
            function prevTrack() {
                let newIndex = currentTrackIndex - 1;
                if (newIndex < 0) newIndex = tracks.length - 1;
                playTrack(newIndex);
            }
            
            // Next track
            function nextTrack() {
                let newIndex = currentTrackIndex + 1;
                if (newIndex >= tracks.length) newIndex = 0;
                playTrack(newIndex);
            }
            
            // Set volume
            function setVolume() {
                audio.volume = volumeSlider.value / 100;
            }
            
            // Search for tracks
            function searchTracks() {
                const query = searchInput.value.trim();
                if (!query) return;
                
                resultsContainer.innerHTML = `
                    <div class="loading">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>Searching for "${query}"</p>
                    </div>
                `;
                
                // Using Deezer API search endpoint
                fetch(`https://cors-anywhere.herokuapp.com/https://api.deezer.com/search?q=${encodeURIComponent(query)}`)
                    .then(response => response.json())
                    .then(data => {
                        tracks = data.data;
                        displayTracks(tracks);
                    })
                    .catch(error => {
                        resultsContainer.innerHTML = `
                            <div class="loading">
                                <i class="fas fa-exclamation-triangle"></i>
                                <p>Error loading tracks. Please try again.</p>
                            </div>
                        `;
                        console.error('Error:', error);
                    });
            }
            
            // Display tracks in results
            function displayTracks(tracks) {
                if (tracks.length === 0) {
                    resultsContainer.innerHTML = `
                        <div class="loading">
                            <i class="fas fa-exclamation-circle"></i>
                            <p>No tracks found. Try a different search.</p>
                        </div>
                    `;
                    return;
                }
                
                resultsContainer.innerHTML = '';
                tracks.forEach((track, index) => {
                    const trackCard = document.createElement('div');
                    trackCard.className = 'track-card';
                    trackCard.innerHTML = `
                        <img src="${track.album.cover_medium}" alt="${track.title}" class="track-image">
                        <div class="track-info">
                            <div class="track-title">${track.title}</div>
                            <div class="track-artist">${track.artist.name}</div>
                        </div>
                    `;
                    trackCard.addEventListener('click', () => {
                        playTrack(index);
                        updatePlaylist();
                    });
                    resultsContainer.appendChild(trackCard);
                });
                
                updatePlaylist();
            }
            
            // Update playlist
            function updatePlaylist() {
                playlistItems.innerHTML = '';
                tracks.forEach((track, index) => {
                    const playlistItem = document.createElement('div');
                    playlistItem.className = 'playlist-item';
                    if (index === currentTrackIndex) {
                        playlistItem.classList.add('active');
                    }
                    playlistItem.innerHTML = `
                        <img src="${track.album.cover_small}" alt="${track.title}">
                        <div class="playlist-item-info">
                            <div class="playlist-item-title">${track.title}</div>
                            <div class="playlist-item-artist">${track.artist.name}</div>
                        </div>
                    `;
                    playlistItem.addEventListener('click', () => playTrack(index));
                    playlistItems.appendChild(playlistItem);
                });
            }
            
            // Event listeners
            searchBtn.addEventListener('click', searchTracks);
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') searchTracks();
            });
            
            playPauseBtn.addEventListener('click', togglePlayPause);
            prevBtn.addEventListener('click', prevTrack);
            nextBtn.addEventListener('click', nextTrack);
            progressBar.addEventListener('click', setProgress);
            volumeSlider.addEventListener('input', setVolume);
            
            audio.addEventListener('timeupdate', updateProgress);
            audio.addEventListener('ended', nextTrack);
            
            // Initialize volume
            setVolume();
        });