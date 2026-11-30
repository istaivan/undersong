;; Undersong: attunement, by hand. (c) 2026 Douglas P. Stoothoff.
;;
;; WAT's job: how far one sung note calms a hostile person of the strata. Written as WebAssembly text, so every
;; operation the rule needs is visible: the multiplications and divisions are f64 exactly as JavaScript does them,
;; and JavaScript's `| 0` (ToInt32: truncate, wrap modulo 2^32, NaN and infinities to 0) is written out below in
;; f64 arithmetic that is exact for every finite input. So this module equals the JS twin for EVERY input number.
;;
;;   discord  the person's remaining discord (0 = calm)
;;   cons     consonance per mille of the sung note against the person's own note (D's table)
;;   power    the cantor's voice          resist  the person's stubbornness
;;   gain  = (power * (200 + cons) / 1000) | 0
;;   calm  = max(1, gain - ((resist * (1000 - cons) / 2000) | 0))
;;   ->      max(0, discord - calm)
;; JS twin: live/src/polyglot.js attune. Boot gate: a sweep of integer and fractional inputs, Object.is equal.
(module
  (memory (export "memory") 1)

  ;; ToInt32, returned as the f64 JavaScript would hold
  (func $toInt32 (param $x f64) (result f64)
    (local $m f64)
    ;; x - x is 0 for every finite x and NaN for NaN and the infinities
    (if (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0))
      (then (return (f64.const 0))))
    (local.set $x (f64.trunc (local.get $x)))
    ;; m = x mod 2^32 in [0, 2^32): division by a power of two, floor, multiply and subtract are all exact here
    (local.set $m
      (f64.sub (local.get $x)
        (f64.mul (f64.floor (f64.div (local.get $x) (f64.const 4294967296))) (f64.const 4294967296))))
    (if (result f64) (f64.ge (local.get $m) (f64.const 2147483648))
      (then (f64.sub (local.get $m) (f64.const 4294967296)))
      (else (f64.add (local.get $m) (f64.const 0)))))

  (func (export "attune") (param $discord f64) (param $cons f64) (param $power f64) (param $resist f64) (result f64)
    (local $gain f64)
    (local $calm f64)
    (local.set $gain
      (call $toInt32
        (f64.div (f64.mul (local.get $power) (f64.add (f64.const 200) (local.get $cons))) (f64.const 1000))))
    (local.set $calm
      (f64.max (f64.const 1)
        (f64.sub (local.get $gain)
          (call $toInt32
            (f64.div (f64.mul (local.get $resist) (f64.sub (f64.const 1000) (local.get $cons))) (f64.const 2000))))))
    (f64.max (f64.const 0) (f64.sub (local.get $discord) (local.get $calm))))
)
