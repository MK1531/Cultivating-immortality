package com.example.game

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin
import kotlin.random.Random

/**
 * Native Android Guzheng & Temple Bell synthesizer matching src/utils/audio.ts
 * Pentatonic D-major scale (宫商角徵羽: D, E, F#, A, B).
 */
class SoundEngine {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private val sampleRate = 22050
    private val guzhengNotes = doubleArrayOf(293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99)
    private var noteCursor = 0
    private var ambientJob: Job? = null
    private val audioPermits = kotlinx.coroutines.sync.Semaphore(4)

    fun play(kind: String, isMuted: Boolean) {
        if (isMuted) return
        scope.launch {
            if (!audioPermits.tryAcquire()) return@launch
            try {
                runCatching {
                    when (kind) {
                        "meditate" -> {
                            val freq = guzhengNotes[noteCursor % 5]
                            noteCursor = (noteCursor + 1) % guzhengNotes.size
                            playPcm(synthGuzheng(freq, 0.55, 0.24))
                        }
                        "breakthrough" -> {
                            playPcm(synthBell(220.0, 1.4, 0.30))
                            delay(110)
                            playPcm(synthGuzheng(440.0, 0.65, 0.22))
                            delay(100)
                            playPcm(synthGuzheng(587.33, 0.75, 0.22))
                        }
                        "fail" -> playPcm(synthDrop(155.0, 72.0, 0.40, 0.24))
                        "loot", "chime" -> {
                            playPcm(synthGuzheng(587.33, 0.45, 0.20))
                            delay(80)
                            playPcm(synthGuzheng(739.99, 0.55, 0.18))
                        }
                        "battle" -> playPcm(synthDrop(195.0, 58.0, 0.16, 0.30))
                        else -> playPcm(synthDrop(660.0, 420.0, 0.045, 0.12))
                    }
                }
            } finally {
                audioPermits.release()
            }
        }
    }

    fun setAmbient(enabled: Boolean, isMuted: Boolean) {
        ambientJob?.cancel()
        ambientJob = null
        if (!enabled || isMuted) return
        ambientJob = scope.launch {
            while (isActive) {
                delay(5600)
                if (!audioPermits.tryAcquire()) continue
                try {
                    runCatching {
                        val f = guzhengNotes[Random.nextInt(guzhengNotes.size)]
                        playPcm(synthGuzheng(f, 1.4, 0.08))
                    }
                } finally {
                    audioPermits.release()
                }
            }
        }
    }

    private fun synthGuzheng(freq: Double, durSec: Double, gain: Double): ShortArray {
        val n = (sampleRate * durSec).toInt()
        val buf = ShortArray(n)
        for (i in 0 until n) {
            val t = i.toDouble() / sampleRate
            val env = (t / 0.012).coerceAtMost(1.0) * exp(-t * 3.8)
            val s = sin(2.0 * PI * freq * t) * 0.72 +
                sin(2.0 * PI * freq * 2.0 * t) * 0.22 * exp(-t * 6.0) +
                sin(2.0 * PI * freq * 3.0 * t) * 0.06 * exp(-t * 9.0)
            buf[i] = (s * env * gain * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return buf
    }

    private fun synthBell(freq: Double, durSec: Double, gain: Double): ShortArray {
        val n = (sampleRate * durSec).toInt()
        val buf = ShortArray(n)
        for (i in 0 until n) {
            val t = i.toDouble() / sampleRate
            val attack = (t / 0.015).coerceAtMost(1.0)
            val s = sin(2.0 * PI * freq * t) * exp(-t * 1.9) * 0.55 +
                sin(2.0 * PI * freq * 2.0 * t) * exp(-t * 2.8) * 0.25 +
                sin(2.0 * PI * freq * 2.756 * t) * exp(-t * 4.2) * 0.14 +
                sin(2.0 * PI * freq * 4.07 * t) * exp(-t * 6.0) * 0.06
            buf[i] = (s * attack * gain * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return buf
    }

    private fun synthDrop(fStart: Double, fEnd: Double, durSec: Double, gain: Double): ShortArray {
        val n = (sampleRate * durSec).toInt()
        val buf = ShortArray(n)
        var phase = 0.0
        for (i in 0 until n) {
            val p = i.toDouble() / n
            val freq = fStart + (fEnd - fStart) * p
            phase += 2.0 * PI * freq / sampleRate
            val env = (1.0 - p) * (1.0 - p)
            buf[i] = (sin(phase) * env * gain * Short.MAX_VALUE).toInt().coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
        }
        return buf
    }

    private fun playPcm(pcm: ShortArray) {
        val byteSize = pcm.size * 2
        val track = AudioTrack.Builder()
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_GAME)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
            )
            .setAudioFormat(
                AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(sampleRate)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
            )
            .setBufferSizeInBytes(byteSize.coerceAtLeast(2048))
            .setTransferMode(AudioTrack.MODE_STATIC)
            .build()
        try {
            if (track.state != AudioTrack.STATE_INITIALIZED) return
            track.write(pcm, 0, pcm.size)
            track.play()
            Thread.sleep(((pcm.size.toLong() * 1000L) / sampleRate) + 40L)
        } finally {
            runCatching { track.stop() }
            runCatching { track.release() }
        }
    }
}
