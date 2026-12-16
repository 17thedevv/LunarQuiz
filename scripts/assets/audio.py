"""Original short musical cues; no samples or existing melodies. Local ffmpeg only."""
from pathlib import Path
import json,math,wave,subprocess
import numpy as np
import imageio_ffmpeg

RATE=44100
# Frequency, onset seconds, note duration. All are intentionally tiny non-looping gestures.
SOUNDS={
 'button-interaction':[(740,0,.065)],
 'player-joining':[(523.25,0,.12),(783.99,.09,.15)],
 'countdown':[(660,0,.13)],
 'correct-answer':[(659.25,0,.15),(987.77,.12,.21)],
 'incorrect-answer':[(392,0,.13),(329.63,.10,.16)],
 'time-warning':[(523.25,0,.09),(523.25,.16,.09)],
 'question-transition':[(587.33,0,.13),(783.99,.07,.12)],
 'combo':[(659.25,0,.12),(783.99,.09,.12),(987.77,.18,.14)],
 'leaderboard-reveal':[(392,0,.16),(523.25,.11,.16),(659.25,.22,.22)],
 'victory':[(523.25,0,.17),(659.25,.13,.17),(783.99,.26,.18),(1046.50,.41,.29)]}

out=Path('assets/audio');out.mkdir(parents=True,exist_ok=True)
cache=Path('assets/.render-cache/audio');cache.mkdir(parents=True,exist_ok=True)
spec=[];report=[]
for name,notes in SOUNDS.items():
    duration=max(onset+length for _,onset,length in notes)+.055
    signal=np.zeros(round(RATE*duration),dtype=np.float64)
    for frequency,onset,length in notes:
        t=np.arange(round(RATE*length))/RATE
        envelope=(1-np.exp(-t/.006))*np.exp(-t/(length*.48))
        envelope*=np.minimum(1,(length-t)/.022)
        tone=(np.sin(2*np.pi*frequency*t)+.16*np.sin(2*np.pi*2*frequency*t))*envelope
        offset=round(onset*RATE);signal[offset:offset+len(tone)]+=tone
    signal-=signal.mean();signal[:220]*=np.linspace(0,1,220);signal[-220:]*=np.linspace(1,0,220)
    signal*=10**(-23/20)/max(np.sqrt(np.mean(signal**2)),1e-10)
    if np.max(np.abs(signal))>10**(-6/20):signal*=10**(-6/20)/np.max(np.abs(signal))
    wav=cache/(name+'.wav')
    with wave.open(str(wav),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes((signal*32767).astype('<i2').tobytes())
    target=out/(name+'.ogg')
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-i',str(wav),'-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact','-c:a','libvorbis','-q:a','3',str(target)],check=True)
    decoded=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-i',str(target),'-f','f32le','-acodec','pcm_f32le','-'],check=True,capture_output=True).stdout
    data=np.frombuffer(decoded,dtype='<f4');peak=float(np.max(np.abs(data)));rms=float(np.sqrt(np.mean(data**2)))
    metrics=dict(id='audio.'+name,durationSeconds=round(len(data)/RATE,4),peakDbFS=round(20*math.log10(max(peak,1e-9)),2),rmsDbFS=round(20*math.log10(max(rms,1e-9)),2),sampleRate=RATE,channels=1)
    assert peak<.60 and -.1<len(data)/RATE-duration<.1 and np.isfinite(data).all()
    report.append(metrics)
    spec.append(dict(id='audio.'+name,path=str(target).replace('\\','/'),category='audio',description=f'Original optional {name.replace("-"," ")} cue; no autoplay.',format='ogg',width=None,height=None,themeCompatibility=['dark','light'],accessibilityDescription='Optional sound only. Always pair with visible text and respect mute.',creationMethod='Original additive sine/harmonic synthesis; scripts/assets/audio.py; libvorbis encoding',source='scripts/assets/audio.py::SOUNDS',licenseStatus='LicenseRef-LunarQuiz-Original',licensePath='assets/LICENSE.txt',productionReadiness='READY_FOR_OWNER_REVIEW',phaseAvailability='DEFERRED' if name=='combo' else 'P0',transparentBackground=None,subtype='sound-effect',**{k:v for k,v in metrics.items() if k!='id'}))
Path('assets/.render-cache/audio-spec.json').write_text(json.dumps(spec,indent=2)+'\n')
Path('docs/evidence/phase-0.5/audio-measurements.json').write_text(json.dumps({'method':'Decoded OGG measurements, RMS (not LUFS), original synthesis','ffmpegVersion':imageio_ffmpeg.get_ffmpeg_version(),'cues':report},indent=2)+'\n')
effects=dict(id='gameplay.effects',path='assets/gameplay/effects.css',category='gameplay',description='Opt-in correct/incorrect/score/combo/countdown/transition/confetti/victory CSS feedback with reduced-motion alternatives.',format='css',width=None,height=None,themeCompatibility=['dark','light'],accessibilityDescription='Decorative effect. Visible status text must remain without animation.',creationMethod='Original authored CSS; finite animations and prefers-reduced-motion override',source='assets/gameplay/effects.css',licenseStatus='LicenseRef-LunarQuiz-Original',licensePath='assets/LICENSE.txt',productionReadiness='READY_FOR_OWNER_REVIEW',phaseAvailability='MIXED_P0_AND_DEFERRED',transparentBackground=None,subtype='effect-stylesheet')
Path('assets/.render-cache/effects-spec.json').write_text(json.dumps([effects],indent=2)+'\n')
print(f'Created and decoded {len(spec)} original OGG cues; no clipping, levels measured.')
