#!/bin/bash
# Explorer cluster, public CPU partition only (fair-use rules in the user's CLAUDE.md). One array task per food.
#   scp -r scripts/foods/blender explorer:/scratch/shenoy.am/relish-foods/
#   ssh explorer 'cd /scratch/shenoy.am/relish-foods && sbatch --array=0-6%4 blender/run.sbatch'
#   (test: sbatch --export=ALL,TEST=1 --array=0-6%4 blender/run.sbatch)
#SBATCH --job-name=relish-foods
#SBATCH --partition=short
#SBATCH --account=b.gyori
#SBATCH --cpus-per-task=8
#SBATCH --mem=8G
#SBATCH --time=01:30:00
#SBATCH --output=/scratch/shenoy.am/relish-foods/logs/%x-%A_%a.out
set -euo pipefail
FOODS=(egg wheat apple orange potato rice avocado)
FOOD=${FOOD:-${FOODS[$SLURM_ARRAY_TASK_ID]}}
BL=/scratch/shenoy.am/blender/blender-4.2.3-linux-x64/blender
BASE=/scratch/shenoy.am/relish-foods
if [ "${TEST:-0}" = "1" ]; then
  ARGS="--out $BASE/test --w 480 --h 360 --samples 24 --png"
else
  ARGS="--out $BASE/out --w 1200 --h 900 --samples ${SAMPLES:-128}"
fi
[ -n "${ONLY:-}" ] && ARGS="$ARGS --only $ONLY"
time "$BL" -b --factory-startup -noaudio -P "$BASE/blender/render.py" -- --food "$FOOD" --threads "$SLURM_CPUS_PER_TASK" $ARGS
