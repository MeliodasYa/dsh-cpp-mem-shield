# dsh-cpp-mem-shield

Zero-token C/C++ memory-safety & hardening auditor: flags unbounded gets/strcpy/strcat/sprintf buffer overflows, system()/popen() command injection, format-string printf(user_buf), insecure rand()/srand(time(0)) tokens, and unchecked memcpy lengths, with hardened CMake compiler flags.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `cpp_mem_shield_scan`: Scan C/C++ .c/.cpp/.h files for strcpy/sprintf/gets overflows, system/popen injection, format-string bugs, weak rand(), and unsafe memcpy.
- `cpp_mem_shield_generate_cmake`: Generate hardened CMake GCC/Clang compile & ASan/UBSan flags from 'target=app enableAsan=true cxxStd=20'.

## Develop

```bash
npm run check
```

## License

MIT
