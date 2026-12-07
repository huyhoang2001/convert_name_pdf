# Low-memory validation

## 2026-12-07 implementation check

- The available Windows host reports 34,028,322,816 bytes of physical RAM (about 31.7 GiB), so this run does not validate behavior on a 4 GB system.
- No pre-change RAM or workload timing baseline was captured; do not interpret build sizes as memory measurements.
- The frontend build emits a 781.6 kB entry chunk and a separate 88.4 kB Word workspace chunk. The 4.03 MB editor dependency is reached through the deferred Word workspace path.
- Record renderer and Core peak memory, Word open time, and representative Excel/PDF workload times on the 4 GB device before claiming improvement.
