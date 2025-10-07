# Makefile for bit counting benchmark

CC = gcc
CFLAGS = -Wall -O2 -std=c99 -pedantic
LDFLAGS = -lm

TARGET = bit_counting_benchmark
SOURCE = bit_counting_benchmark.c

# Default target
all: $(TARGET)

# Build the benchmark
$(TARGET): $(SOURCE)
	$(CC) $(CFLAGS) -o $(TARGET) $(SOURCE) $(LDFLAGS)

# Run the benchmark
run: $(TARGET)
	./$(TARGET)

# Build with different optimization levels
benchmark-O0: $(SOURCE)
	$(CC) -Wall -O0 -std=c99 -pedantic -o $(TARGET)_O0 $(SOURCE) $(LDFLAGS)
	@echo "Built with -O0 (no optimization)"

benchmark-O1: $(SOURCE)
	$(CC) -Wall -O1 -std=c99 -pedantic -o $(TARGET)_O1 $(SOURCE) $(LDFLAGS)
	@echo "Built with -O1"

benchmark-O2: $(SOURCE)
	$(CC) -Wall -O2 -std=c99 -pedantic -o $(TARGET)_O2 $(SOURCE) $(LDFLAGS)
	@echo "Built with -O2"

benchmark-O3: $(SOURCE)
	$(CC) -Wall -O3 -std=c99 -pedantic -o $(TARGET)_O3 $(SOURCE) $(LDFLAGS)
	@echo "Built with -O3 (aggressive optimization)"

# Build all optimization levels
all-opts: benchmark-O0 benchmark-O1 benchmark-O2 benchmark-O3

# Run all optimization levels
compare-opts: all-opts
	@echo "========================================"
	@echo "Comparing optimization levels"
	@echo "========================================"
	@echo ""
	@echo "Running with -O0 (no optimization):"
	@./$(TARGET)_O0
	@echo ""
	@echo "Running with -O1:"
	@./$(TARGET)_O1
	@echo ""
	@echo "Running with -O2:"
	@./$(TARGET)_O2
	@echo ""
	@echo "Running with -O3 (aggressive):"
	@./$(TARGET)_O3

# Clean build artifacts
clean:
	rm -f $(TARGET) $(TARGET)_O0 $(TARGET)_O1 $(TARGET)_O2 $(TARGET)_O3

# Show compiler info
info:
	@echo "Compiler: $(CC)"
	@$(CC) --version
	@echo "Flags: $(CFLAGS)"

.PHONY: all run clean info benchmark-O0 benchmark-O1 benchmark-O2 benchmark-O3 all-opts compare-opts

