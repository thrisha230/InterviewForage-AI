FROM python:3.12-slim
RUN groupadd -g 10001 sandbox && useradd -u 10001 -g sandbox -M -s /usr/sbin/nologin sandbox && pip install --no-cache-dir pytest==8.3.5
WORKDIR /workspace
USER 10001:10001
ENTRYPOINT ["python"]

