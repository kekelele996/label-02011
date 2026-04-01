# 多阶段构建 - 编译阶段
FROM --platform=$BUILDPLATFORM maven:3.9-eclipse-temurin-17 AS builder

WORKDIR /app

# 配置阿里云Maven镜像加速
RUN mkdir -p /root/.m2 && echo '<?xml version="1.0" encoding="UTF-8"?>\n\
<settings>\n\
  <mirrors>\n\
    <mirror>\n\
      <id>aliyun</id>\n\
      <mirrorOf>central</mirrorOf>\n\
      <name>Aliyun Maven</name>\n\
      <url>https://maven.aliyun.com/repository/public</url>\n\
    </mirror>\n\
  </mirrors>\n\
</settings>' > /root/.m2/settings.xml

COPY pom.xml .
COPY src ./src

# Docker 环境：替换数据库主机为 mysql
RUN sed -i 's/localhost:3306/mysql:3306/g' src/main/resources/db.properties

RUN mvn clean package -DskipTests -B

# 运行阶段 - 使用跨平台 Tomcat 镜像
FROM tomcat:10.1.19-jdk17-temurin

# 删除默认应用
RUN rm -rf /usr/local/tomcat/webapps/*

# 复制编译好的 WAR 包
COPY --from=builder /app/target/ROOT.war /usr/local/tomcat/webapps/ROOT.war

# 设置时区
ENV TZ=Asia/Shanghai

EXPOSE 8080

CMD ["catalina.sh", "run"]
